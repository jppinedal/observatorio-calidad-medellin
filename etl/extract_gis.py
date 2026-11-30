"""Servidor de mapas de la Alcaldía: límites de comunas y mortalidad general por comuna."""

from __future__ import annotations

import json
import re

import polars as pl

from etl.common.almacen import escribir_atomico
from etl.common.comunas import COMUNAS, territorio_comuna
from etl.common.contexto import Contexto

FUENTE = "gis_comunas"
BASE = "https://www.medellin.gov.co/servidormapas/rest/services"
MORTALIDAD = f"{BASE}/salud_protec_soc/VC_Datos_Enfermedades/MapServer/3"
LIMITES = f"{BASE}/ServiciosCiudad/CartografiaBase/MapServer/11"


def limpiar_limites(geojson: dict) -> dict:
    """Deja las 21 comunas y corregimientos, con código y nombre."""
    elementos = []
    for elemento in geojson["features"]:
        codigo = str(elemento["properties"].get("codigo") or "")
        if codigo not in COMUNAS:
            continue
        territorio_cod, nombre = territorio_comuna(codigo)
        elementos.append(
            {"type": "Feature", "properties": {"territorio_cod": territorio_cod, "nombre": nombre},
             "geometry": elemento["geometry"]}
        )
    elementos.sort(key=lambda e: e["properties"]["territorio_cod"])
    if len(elementos) != len(COMUNAS):
        raise RuntimeError(f"Se esperaban {len(COMUNAS)} comunas y llegaron {len(elementos)}")
    return {"type": "FeatureCollection", "features": elementos}


def extraer(ctx: Contexto) -> pl.DataFrame:
    limites = ctx.sesion.json(
        f"{LIMITES}/query",
        params={"where": "1=1", "outFields": "codigo", "outSR": 4326, "geometryPrecision": 5,
                "maxAllowableOffset": 0.0001, "f": "geojson"},
    )
    escribir_atomico(
        ctx.rutas.cache / "geo" / "comunas.geojson",
        json.dumps(limpiar_limites(limites), ensure_ascii=False, separators=(",", ":")),
    )

    respuesta = ctx.sesion.json(
        f"{MORTALIDAD}/query",
        params={"where": "1=1", "outFields": "*", "returnGeometry": "false", "f": "json"},
    )
    filas = [e["attributes"] for e in respuesta["features"]]
    anios = sorted({int(m.group(1)) for k in filas[0] if (m := re.fullmatch(r"casos_(\d{4})", k))})
    if not anios:
        raise RuntimeError("La capa de mortalidad no trae columnas de casos por año")

    salida = ctx.constructor(FUENTE, MORTALIDAD)
    for f in filas:
        territorio_cod, nombre = territorio_comuna(str(f["comuna"]))
        for anio in anios:
            casos, tasa = f.get(f"casos_{anio}"), f.get(f"tasa_{anio}")
            if casos is None:
                continue
            # La tasa de «sin información» no tiene población que la respalde.
            valor = None if territorio_cod.endswith("C99") else tasa
            salida.agregar(
                "mortalidad_general_comuna", territorio_cod, str(anio), f"{anio}-12-31",
                valor=valor, numerador=casos, territorio=nombre,
            )
    return salida.tabla()
