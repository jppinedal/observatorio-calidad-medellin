"""DANE, proyecciones de población municipal (denominador de las tasas)."""

from __future__ import annotations

import re
import urllib.parse
from datetime import datetime, timezone

import fastexcel
import polars as pl

from etl.common.contexto import Contexto
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN

FUENTE = "dane_poblacion"
SITIO = "https://www.dane.gov.co"
PAGINA = SITIO + "/index.php/estadisticas-por-tema/demografia-y-poblacion/proyecciones-de-poblacion"
PRIMER_ANIO = 2018
HOJA = "PobMunicipalxÁrea"


def enlace_municipal(pagina: str) -> str:
    candidatos = re.findall(r'href="([^"]*PPED-AreaMun-[^"]+\.xlsx)"', pagina)
    if not candidatos:
        raise RuntimeError("La página del DANE no enlaza las proyecciones municipales por área")
    return urllib.parse.urljoin(SITIO, candidatos[0])


def leer(tabla: list[list[str]]) -> pl.DataFrame:
    """Filas (departamento, municipio, año, población total) a partir de la hoja completa."""
    inicio = next(i for i, f in enumerate(tabla) if "DP" in f and "MPIO" in f)
    encabezado = [c.upper() for c in tabla[inicio]]
    dp, mpio = encabezado.index("DP"), encabezado.index("MPIO")
    anio = next(i for i, c in enumerate(encabezado) if c.startswith(("AÑO", "ANO")))
    area = next(i for i, c in enumerate(encabezado) if "REA" in c)
    poblacion = next(i for i, c in enumerate(encabezado) if i > area and c)
    filas = [
        (f[dp].zfill(2), f[mpio].zfill(5), int(float(f[anio])), float(f[poblacion]))
        for f in tabla[inicio + 1:]
        if f[area].strip().lower() == "total" and f[dp].isdigit()
    ]
    return pl.DataFrame(filas, schema=["depto", "mpio", "anio", "poblacion"], orient="row")


def extraer(ctx: Contexto) -> pl.DataFrame:
    url = enlace_municipal(ctx.sesion.texto(PAGINA))
    ruta = ctx.sesion.descargar(url, ctx.rutas.tmp / "poblacion.xlsx")
    try:
        hoja = fastexcel.read_excel(ruta).load_sheet(HOJA, header_row=None, dtypes="string").to_polars()
        datos = leer([["" if v is None else str(v).strip() for v in f] for f in hoja.iter_rows()])
    finally:
        ruta.unlink(missing_ok=True)

    hoy = datetime.now(timezone.utc).year
    datos = datos.filter(pl.col("anio").is_between(PRIMER_ANIO, hoy))
    salida = ctx.constructor(FUENTE, url)
    cortes = {
        MEDELLIN: datos.filter(pl.col("mpio") == MEDELLIN),
        ANTIOQUIA: datos.filter(pl.col("depto") == ANTIOQUIA),
        COLOMBIA: datos,
    }
    for territorio, filas in cortes.items():
        por_anio = filas.group_by("anio").agg(pl.col("poblacion").sum(), n=pl.len()).sort("anio")
        for anio, total, _ in por_anio.iter_rows():
            salida.agregar("poblacion", territorio, str(anio), f"{anio}-06-30", valor=total)
    nacional = datos.filter(pl.col("anio") == hoy)
    if nacional["mpio"].n_unique() < 1100 or not 45e6 < nacional["poblacion"].sum() < 65e6:
        raise RuntimeError("La población nacional leída no es plausible")
    ctx.meta["archivo"] = url
    return salida.tabla()
