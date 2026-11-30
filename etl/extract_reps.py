"""Oferta de servicios: REPS publicado en datos.gov.co (sedes y capacidad instalada).

Solo se piden columnas agregadas: los datasets traen documentos, correos y teléfonos que
nunca se descargan. Los servicios habilitados no están en datos abiertos; si alguien deja
exportaciones del portal REPS en data/manual/reps/, se avisa (aún no se leen).
"""

from __future__ import annotations

import re

import polars as pl

from etl.common.contexto import Contexto
from etl.common.periodos import corte_reps
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN

FUENTE = "reps_datos_abiertos"
SEDES, CAPACIDAD = "c36g-9fc2", "s2ru-bqt6"
URL_SEDES = f"https://www.datos.gov.co/d/{SEDES}"
URL_CAPACIDAD = f"https://www.datos.gov.co/d/{CAPACIDAD}"

CLASES = {
    "ips": "Instituciones Prestadoras de Servicios de Salud - IPS",
    "transporte": "Transporte Especial de Pacientes",
}
FILTRO_SEDES = {
    MEDELLIN: f"municipiosede='{MEDELLIN}'",
    ANTIOQUIA: f"starts_with(municipiosede, '{ANTIOQUIA}')",
    COLOMBIA: None,
}
FILTRO_CAPACIDAD = {
    MEDELLIN: "departamento='Antioquia' and upper(municipio) like 'MEDELL%'",
    ANTIOQUIA: "departamento='Antioquia'",
    COLOMBIA: None,
}


def _donde(*condiciones: str | None) -> dict[str, str]:
    activas = [c for c in condiciones if c]
    return {"where": " and ".join(activas)} if activas else {}


def _sedes(ctx: Contexto, salida) -> None:
    for territorio, filtro in FILTRO_SEDES.items():
        for sufijo, clase in CLASES.items():
            condicion = _donde(filtro, f"claseprestador='{clase}'")
            medidas = ("count(*) as sedes, count(distinct codigoprestador) as prestadores, "
                       "max(fecha_corte_reps) as corte")
            total = ctx.sesion.soda(SEDES, select=medidas, **condicion)[0]
            if not int(total["sedes"]):
                raise RuntimeError(f"El REPS no devolvió sedes de {sufijo} para {territorio}")
            corte = corte_reps(total["corte"])
            filas = [(None, total)] + [
                (f["naturalezajuridica"], f)
                for f in ctx.sesion.soda(
                    SEDES, select=f"naturalezajuridica, {medidas}", group="naturalezajuridica",
                    **condicion,
                )
            ]
            for categoria, f in filas:
                for medida in ("prestadores", "sedes"):
                    salida.agregar(
                        f"reps_{medida}_{sufijo}", territorio, corte[:7], corte,
                        valor=int(f[medida]), categoria=categoria, url_fuente=URL_SEDES,
                    )


def _capacidad(ctx: Contexto, salida) -> None:
    for territorio, filtro in FILTRO_CAPACIDAD.items():
        filas = ctx.sesion.soda(
            CAPACIDAD,
            select=("nom_grupo_capacidad as grupo, nom_descripcion_capacidad as descripcion, "
                    "sum(num_cantidad_capacidad_instalada) as cantidad, max(fecha_corte) as corte"),
            group="nom_grupo_capacidad, nom_descripcion_capacidad",
            **_donde(filtro),
        )
        if not filas:
            raise RuntimeError(f"El REPS no devolvió capacidad instalada para {territorio}")
        corte = corte_reps(filas[0]["corte"])
        totales = {"camas_total": 0, "camas_cuidado_intensivo": 0, "ambulancias": 0}
        for f in filas:
            grupo, descripcion = f["grupo"], f.get("descripcion") or "Sin descripción"
            cantidad = int(float(f["cantidad"]))
            salida.agregar(
                "capacidad_instalada", territorio, corte[:7], corte, valor=cantidad,
                categoria=f"{grupo} · {descripcion}", url_fuente=URL_CAPACIDAD,
            )
            if grupo == "CAMAS":
                totales["camas_total"] += cantidad
                if re.search("intensiv", descripcion, re.I):
                    totales["camas_cuidado_intensivo"] += cantidad
            elif grupo == "AMBULANCIAS":
                totales["ambulancias"] += cantidad
        for indicador, cantidad in totales.items():
            salida.agregar(indicador, territorio, corte[:7], corte, valor=cantidad,
                           url_fuente=URL_CAPACIDAD)


def extraer(ctx: Contexto) -> pl.DataFrame:
    salida = ctx.constructor(FUENTE, URL_SEDES)
    _sedes(ctx, salida)
    _capacidad(ctx, salida)
    manuales = sorted(
        p.name for p in (ctx.rutas.manual / "reps").glob("*") if p.is_file() and p.suffix != ".md"
    )
    if manuales:
        ctx.avisos.append(
            f"Hay archivos manuales del REPS que el ETL aún no lee: {', '.join(manuales[:5])}"
        )
    return salida.tabla()
