"""Último dato válido por fuente y registro del último intento."""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path

import polars as pl

from etl.common.esquema import COLUMNAS, COLUMNAS_EXTRA
from etl.config import Rutas


def ahora() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def escribir_atomico(ruta: Path, texto: str) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    temporal = ruta.with_suffix(ruta.suffix + ".tmp")
    temporal.write_text(texto, encoding="utf-8", newline="\n")
    os.replace(temporal, ruta)


class Almacen:
    def __init__(self, rutas: Rutas) -> None:
        self.rutas = rutas

    def _ruta(self, fuente: str) -> Path:
        return self.rutas.cache / f"{fuente}.parquet"

    def leer(self, fuente: str) -> pl.DataFrame | None:
        """La caché de una fuente. Una extensión del esquema agregada después queda vacía."""
        ruta = self._ruta(fuente)
        if not ruta.exists():
            return None
        df = pl.read_parquet(ruta)
        nuevas = [c for c in COLUMNAS_EXTRA if c not in df.columns]
        if nuevas and set(df.columns) | set(nuevas) == set(COLUMNAS):
            vacias = [pl.lit(None, dtype=COLUMNAS[c]).alias(c) for c in nuevas]
            df = df.with_columns(vacias).select(list(COLUMNAS))
        return df

    def desactualizada(self, fuente: str) -> bool:
        """Verdadero si el archivo guardado no tiene las columnas del esquema actual."""
        ruta = self._ruta(fuente)
        return ruta.exists() and list(pl.read_parquet_schema(ruta)) != list(COLUMNAS)

    def guardar(self, fuente: str, df: pl.DataFrame) -> None:
        ruta = self._ruta(fuente)
        ruta.parent.mkdir(parents=True, exist_ok=True)
        temporal = ruta.with_suffix(".parquet.tmp")
        df.write_parquet(temporal, compression="zstd")
        os.replace(temporal, ruta)

    def estado(self) -> dict:
        if not self.rutas.estado.exists():
            return {"fuentes": {}}
        return json.loads(self.rutas.estado.read_text(encoding="utf-8"))

    def registrar_exito(self, fuente: str, df: pl.DataFrame, meta: dict, avisos: list[str]) -> None:
        estado = self.estado()
        momento = ahora()
        estado["fuentes"][fuente] = {
            "estado": "ok",
            "ultimo_intento": momento,
            "ultimo_exito": momento,
            "mensaje": None,
            "avisos": avisos,
            "filas": df.height,
            "fecha_corte_max": df["fecha_corte"].max() if df.height else None,
            "meta": meta,
        }
        self._escribir_estado(estado)

    def registrar_error(self, fuente: str, mensaje: str) -> None:
        """Conserva la fecha del último éxito y los metadatos; solo anota el intento fallido."""
        # El estado se publica: las rutas locales no deben aparecer en los mensajes.
        raiz = str(self.rutas.raiz)
        for variante in (raiz, raiz.replace("\\", "/"), raiz.replace("\\", "\\\\")):
            mensaje = mensaje.replace(variante, ".")
        estado = self.estado()
        anterior = estado["fuentes"].get(fuente, {})
        estado["fuentes"][fuente] = {
            **anterior,
            "estado": "error",
            "ultimo_intento": ahora(),
            "mensaje": mensaje[:500],
        }
        self._escribir_estado(estado)

    def _escribir_estado(self, estado: dict) -> None:
        texto = json.dumps(estado, ensure_ascii=False, indent=2, sort_keys=True)
        escribir_atomico(self.rutas.estado, texto + "\n")
