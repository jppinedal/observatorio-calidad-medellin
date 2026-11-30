"""Publica los archivos estáticos en public/data/.

  series/<dimensión>.json   filas por territorio (incluye desgloses por EPS y categoría)
  ips/<indicador>.json      detalle por IPS de Medellín
  directorio/*.json         instituciones de Medellín y su capacidad declarada
  descargas/*.zip           todos los datos en CSV
  observatorio.parquet      la tabla completa
  indicadores.json, diccionario.json, estado.json, geo/comunas.geojson, manifiesto.json

Además escribe docs/diccionario-datos.md.

Los JSON de datos usan {"comunes": {...}, "columnas": [...], "filas": [[...]]}: los nombres
no se repiten y lo que es igual en todas las filas va una sola vez en «comunes».
"""

from __future__ import annotations

import io
import json
import os
import shutil
import zipfile
from pathlib import Path

import polars as pl

from etl import diccionario
from etl.common import directorio
from etl.common.almacen import escribir_atomico
from etl.config import Rutas

TAMANO_MAXIMO_JSON = 5 * 1024 * 1024
DECIMALES = 6
ZIP_CSV = "descargas/observatorio-csv.zip"
COLUMNAS_FICHA = (
    "id", "nombre", "dimension", "fuente", "definicion", "formula", "numerador", "denominador",
    "unidad", "sentido", "ficha_oficial", "enlace_ficha", "notas",
)


def como_json(df: pl.DataFrame) -> str:
    """{"comunes": columnas con un solo valor, "columnas": el resto, "filas": [...]}."""
    redondeada = df.with_columns(pl.col(pl.Float64).round(DECIMALES))
    constantes = [c for c in redondeada.columns if redondeada[c].n_unique() == 1]
    variables = redondeada.drop(constantes)
    contenido = {
        "comunes": {c: redondeada[c][0] for c in constantes},
        "columnas": variables.columns,
        "filas": [list(f) for f in variables.iter_rows()],
    }
    return json.dumps(contenido, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"


def como_csv(df: pl.DataFrame) -> bytes:
    """CSV en UTF-8 con BOM (para Excel). Un texto que empiece como fórmula se neutraliza."""
    seguro = df.with_columns(
        pl.when(pl.col(pl.String).str.contains(r"^[=+\-@\t\r]"))
        .then(pl.lit("'") + pl.col(pl.String))
        .otherwise(pl.col(pl.String))
        .name.keep()
    )
    return ("﻿" + seguro.write_csv()).encode("utf-8")


def comprimir(contenidos: dict[str, bytes]) -> bytes:
    """ZIP reproducible: mismos datos, mismos bytes (sin fechas ni permisos del equipo)."""
    memoria = io.BytesIO()
    with zipfile.ZipFile(memoria, "w") as archivo:
        for nombre in sorted(contenidos):
            entrada = zipfile.ZipInfo(nombre, date_time=(1980, 1, 1, 0, 0, 0))
            entrada.compress_type = zipfile.ZIP_DEFLATED
            entrada.create_system = 3
            entrada.external_attr = 0o644 << 16
            archivo.writestr(entrada, contenidos[nombre], compresslevel=9)
    return memoria.getvalue()


def _leeme(catalogo: dict) -> bytes:
    lineas = ["Observatorio ciudadano de calidad de la atención hospitalaria, Medellín", ""]
    lineas += catalogo.get("avisos", [])
    lineas += ["", "observatorio.csv: indicadores en formato largo. suprimido=true significa oculto",
               "por privacidad; un valor vacío sin esa marca significa que no hay dato.",
               "indicadores.csv: ficha de cada indicador.",
               "diccionario.csv: tipo y significado de cada columna.",
               "ips.csv y capacidad_sedes.csv: instituciones de Medellín (REPS).", "", "Fuentes y licencias:"]
    for fuente in catalogo.get("fuentes", {}).values():
        lineas.append(f"- {fuente['nombre']} | {fuente['licencia']} | {fuente['url']}")
        if fuente.get("cita"):
            lineas.append(f"  Cita: {fuente['cita']}")
    return ("﻿" + "\r\n".join(lineas) + "\r\n").encode("utf-8")


def paquete_csv(df: pl.DataFrame, catalogo: dict, tablas: dict[str, pl.DataFrame]) -> bytes:
    fichas = pl.DataFrame(
        [{c: None if f.get(c) is None else str(f.get(c)) for c in COLUMNAS_FICHA} for f in catalogo["indicadores"]],
        schema={c: pl.String for c in COLUMNAS_FICHA},
    )
    contenidos = {"observatorio.csv": como_csv(df), "indicadores.csv": como_csv(fichas),
                  "diccionario.csv": como_csv(diccionario.tabla_de_columnas()),
                  "LEEME.txt": _leeme(catalogo)}
    contenidos.update({f"{nombre}.csv": como_csv(tabla) for nombre, tabla in tablas.items()})
    return comprimir(contenidos)


def _manifiesto(df: pl.DataFrame, archivos: dict[str, int]) -> dict:
    indicadores = (
        df.group_by("indicador_id")
        .agg(
            filas=pl.len(),
            fecha_corte_max=pl.col("fecha_corte").max(),
            fecha_corte_min=pl.col("fecha_corte").min(),
            suprimidas=pl.col("suprimido").sum(),
            con_detalle_ips=pl.col("ips_codigo_habilitacion").is_not_null().any(),
        )
        .sort("indicador_id")
    )
    bdua = df.filter(pl.col("indicador_id") == "afiliados_bdua")["fecha_corte"].max()
    return {
        "indicadores": {f.pop("indicador_id"): f for f in indicadores.to_dicts()},
        "fecha_corte_afiliados_para_tasas": bdua,
        "archivos": dict(sorted(archivos.items())),
    }


def _escribir_bytes(ruta: Path, datos: bytes) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    temporal = ruta.with_name(ruta.name + ".tmp")
    temporal.write_bytes(datos)
    os.replace(temporal, ruta)


def publicar(df: pl.DataFrame, rutas: Rutas) -> list[str]:
    """Escribe la salida y devuelve los avisos de tamaño."""
    destino = rutas.publico
    archivos: dict[str, int] = {}

    def escribir(relativa: str, texto: str) -> None:
        escribir_atomico(destino / relativa, texto)
        archivos[relativa] = (destino / relativa).stat().st_size

    def escribir_binario(relativa: str, datos: bytes) -> None:
        _escribir_bytes(destino / relativa, datos)
        archivos[relativa] = len(datos)

    territorios = df.filter(pl.col("ips_codigo_habilitacion").is_null())
    for (dimension,), grupo in territorios.group_by("dimension", maintain_order=True):
        escribir(f"series/{dimension}.json", como_json(grupo))
    ips = df.filter(pl.col("ips_codigo_habilitacion").is_not_null())
    for (indicador,), grupo in ips.group_by("indicador_id", maintain_order=True):
        escribir(f"ips/{indicador}.json", como_json(grupo))

    memoria = io.BytesIO()
    df.write_parquet(memoria, compression="zstd")
    escribir_binario("observatorio.parquet", memoria.getvalue())

    tablas = directorio.leer(rutas)
    for nombre, tabla in tablas.items():
        escribir(f"directorio/{nombre}.json", como_json(tabla))
    catalogo = json.loads(rutas.catalogo.read_text(encoding="utf-8"))
    escribir_binario(ZIP_CSV, paquete_csv(df, catalogo, tablas))
    descripcion = diccionario.construir(df, catalogo)
    escribir("diccionario.json", json.dumps(descripcion, ensure_ascii=False, indent=1) + "\n")
    escribir_atomico(rutas.diccionario, diccionario.a_markdown(descripcion, catalogo))

    escribir("indicadores.json", rutas.catalogo.read_text(encoding="utf-8"))
    if rutas.estado.exists():
        escribir("estado.json", rutas.estado.read_text(encoding="utf-8"))
    geo = rutas.cache / "geo" / "comunas.geojson"
    if geo.exists():
        escribir("geo/comunas.geojson", geo.read_text(encoding="utf-8"))

    # Se retiran archivos generados en corridas anteriores que ya no corresponden.
    for carpeta in ("series", "ips"):
        for ruta in (destino / carpeta).glob("*.json"):
            if f"{carpeta}/{ruta.name}" not in archivos:
                ruta.unlink()
    shutil.rmtree(destino / "tmp", ignore_errors=True)

    avisos = [
        f"{nombre} pesa {tamano / 1048576:.1f} MB (más de 5 MB): usar el Parquet o dividirlo"
        for nombre, tamano in archivos.items()
        if nombre.endswith(".json") and tamano > TAMANO_MAXIMO_JSON
    ]
    escribir_atomico(
        destino / "manifiesto.json",
        json.dumps(_manifiesto(df, archivos), ensure_ascii=False, indent=1) + "\n",
    )
    return avisos
