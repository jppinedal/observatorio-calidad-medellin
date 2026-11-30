"""Oferta de servicios: REPS publicado en datos.gov.co (sedes y capacidad instalada).

Produce las cifras agregadas y el directorio de instituciones de Medellín para el buscador.
Solo se piden las columnas necesarias: los datasets traen documentos, correos, teléfonos y
nombres de gerentes que nunca se descargan. Los servicios habilitados no están en datos
abiertos; si alguien deja exportaciones del portal REPS en data/manual/reps/, se avisa
(aún no se leen).
"""

from __future__ import annotations

import re

import polars as pl

from etl.common import directorio
from etl.common.contexto import Contexto
from etl.common.periodos import corte_reps
from etl.common.reps import CLASES, SEDES, filtro_instituciones
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN

FUENTE = "reps_datos_abiertos"
CAPACIDAD = "s2ru-bqt6"
URL_SEDES = f"https://www.datos.gov.co/d/{SEDES}"
URL_CAPACIDAD = f"https://www.datos.gov.co/d/{CAPACIDAD}"
MINIMO_SEDES = 800  # Medellín tiene alrededor de 1.200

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


def instituciones(filas: list[dict]) -> pl.DataFrame:
    """Directorio a partir de las filas del REPS, una por sede."""
    cortas = dict(zip(CLASES.values(), directorio.CLASES_CORTAS, strict=True))

    def limpio(texto: str | None) -> str | None:
        return " ".join(texto.split()) or None if texto else None

    registros = [
        {
            "codigo_habilitacion": f["codigohabilitacionsede"].zfill(12),
            "codigo_prestador": f["codigoprestador"].zfill(10),
            "nombre_prestador": limpio(f["nombreprestador"]),
            "nombre_sede": limpio(f.get("nombresede")) or limpio(f["nombreprestador"]),
            "clase": cortas[f["claseprestador"]],
            "naturaleza_juridica": limpio(f.get("naturalezajuridica")),
            "es_ese": (f.get("ese") or "").strip().upper() == "SI",
            "direccion": limpio(f.get("direcci_nsede")),
            "fecha_corte": corte_reps(f["fecha_corte_reps"]),
        }
        for f in filas
    ]
    return pl.DataFrame(registros, schema=directorio.tipos("ips")).sort(
        "nombre_prestador", "codigo_habilitacion"
    )


def capacidad_por_sede(filas: list[dict], sedes: set[str]) -> pl.DataFrame:
    """Capacidad declarada de las sedes del directorio, sumada por tipo."""
    totales: dict[tuple[str, str, str], int] = {}
    cortes = set()
    for f in filas:
        codigo = str(f["c_digo_prestador"]).zfill(10) + str(f["n_mero_sede"]).zfill(2)
        if codigo not in sedes:
            continue
        clave = (codigo, f["nom_grupo_capacidad"], f.get("nom_descripcion_capacidad") or "Sin descripción")
        totales[clave] = totales.get(clave, 0) + int(float(f["num_cantidad_capacidad_instalada"]))
        cortes.add(corte_reps(f["fecha_corte"]))
    if len(cortes) != 1:
        raise RuntimeError(f"La capacidad por sede trae {len(cortes)} fechas de corte")
    corte = cortes.pop()
    return pl.DataFrame(
        [
            {"codigo_habilitacion": c, "grupo": g, "descripcion": d, "cantidad": n, "fecha_corte": corte}
            for (c, g, d), n in sorted(totales.items())
        ],
        schema=directorio.tipos("capacidad_sedes"),
    )


def _directorio(ctx: Contexto) -> None:
    filas = ctx.sesion.soda(
        SEDES,
        select=("codigohabilitacionsede, codigoprestador, nombreprestador, nombresede, claseprestador, "
                "naturalezajuridica, ese, direcci_nsede, fecha_corte_reps"),
        where=filtro_instituciones(),
    )
    if len(filas) < MINIMO_SEDES:
        raise RuntimeError(f"El directorio del REPS trae solo {len(filas)} sedes")
    tabla = instituciones(filas)
    capacidad = ctx.sesion.soda(
        CAPACIDAD,
        select=("c_digo_prestador, n_mero_sede, nom_grupo_capacidad, nom_descripcion_capacidad, "
                "num_cantidad_capacidad_instalada, fecha_corte"),
        where=FILTRO_CAPACIDAD[MEDELLIN],
    )
    por_sede = capacidad_por_sede(capacidad, set(tabla["codigo_habilitacion"]))
    directorio.guardar(ctx.rutas, "ips", tabla)
    directorio.guardar(ctx.rutas, "capacidad_sedes", por_sede)


def extraer(ctx: Contexto) -> pl.DataFrame:
    salida = ctx.constructor(FUENTE, URL_SEDES)
    _sedes(ctx, salida)
    _capacidad(ctx, salida)
    _directorio(ctx)
    manuales = sorted(
        p.name for p in (ctx.rutas.manual / "reps").glob("*") if p.is_file() and p.suffix != ".md"
    )
    if manuales:
        ctx.avisos.append(
            f"Hay archivos manuales del REPS que el ETL aún no lee: {', '.join(manuales[:5])}"
        )
    return salida.tabla()
