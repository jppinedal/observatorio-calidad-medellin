"""Publica los archivos estáticos en public/data/.

  series/<dimensión>.json   filas por territorio (incluye desgloses por EPS y categoría)
  ips/<indicador>.json      detalle por IPS de Medellín
  observatorio.parquet      la tabla completa
  indicadores.json, estado.json, geo/comunas.geojson, manifiesto.json

Los JSON usan {"comunes": {...}, "columnas": [...], "filas": [[...]]}: los nombres no se
repiten y lo que es igual en todas las filas va una sola vez en «comunes».
"""

from __future__ import annotations

import io
import json
import os
import shutil

import polars as pl

from etl.common.almacen import escribir_atomico
from etl.config import Rutas

TAMANO_MAXIMO_JSON = 5 * 1024 * 1024
DECIMALES = 6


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


def publicar(df: pl.DataFrame, rutas: Rutas) -> list[str]:
    """Escribe la salida y devuelve los avisos de tamaño."""
    destino = rutas.publico
    archivos: dict[str, int] = {}

    def escribir(relativa: str, texto: str) -> None:
        escribir_atomico(destino / relativa, texto)
        archivos[relativa] = (destino / relativa).stat().st_size

    territorios = df.filter(pl.col("ips_codigo_habilitacion").is_null())
    for (dimension,), grupo in territorios.group_by("dimension", maintain_order=True):
        escribir(f"series/{dimension}.json", como_json(grupo))
    ips = df.filter(pl.col("ips_codigo_habilitacion").is_not_null())
    for (indicador,), grupo in ips.group_by("indicador_id", maintain_order=True):
        escribir(f"ips/{indicador}.json", como_json(grupo))

    memoria = io.BytesIO()
    df.write_parquet(memoria, compression="zstd")
    parquet = destino / "observatorio.parquet"
    parquet.parent.mkdir(parents=True, exist_ok=True)
    temporal = parquet.with_suffix(".tmp")
    temporal.write_bytes(memoria.getvalue())
    os.replace(temporal, parquet)
    archivos["observatorio.parquet"] = parquet.stat().st_size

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
