"""Directorio de instituciones de Medellín para el buscador de IPS.

Solo datos institucionales: nunca teléfonos, correos, documentos ni nombres de personas.
"""

from __future__ import annotations

import os
from pathlib import Path

import pandera.polars as pa
import polars as pl

from etl.config import Rutas

CLASES_CORTAS = ("IPS", "Transporte especial de pacientes")
FECHA = pa.Check.str_matches(r"^\d{4}-\d{2}-\d{2}$")
CODIGO_SEDE = pa.Check.str_matches(r"^\d{12}$")

INSTITUCIONES = pa.DataFrameSchema(
    {
        "codigo_habilitacion": pa.Column(pl.String, CODIGO_SEDE, unique=True),
        "codigo_prestador": pa.Column(pl.String, pa.Check.str_matches(r"^\d{10}$")),
        "nombre_prestador": pa.Column(pl.String),
        "nombre_sede": pa.Column(pl.String),
        "clase": pa.Column(pl.String, pa.Check.isin(CLASES_CORTAS)),
        "naturaleza_juridica": pa.Column(pl.String, nullable=True),
        "es_ese": pa.Column(pl.Boolean),
        "direccion": pa.Column(pl.String, nullable=True),
        "fecha_corte": pa.Column(pl.String, FECHA),
    },
    strict=True,
    ordered=True,
)

CAPACIDAD = pa.DataFrameSchema(
    {
        "codigo_habilitacion": pa.Column(pl.String, CODIGO_SEDE),
        "grupo": pa.Column(pl.String),
        "descripcion": pa.Column(pl.String),
        "cantidad": pa.Column(pl.Int64, pa.Check.ge(0)),
        "fecha_corte": pa.Column(pl.String, FECHA),
    },
    strict=True,
    ordered=True,
)

TABLAS = {"ips": INSTITUCIONES, "capacidad_sedes": CAPACIDAD}


def tipos(nombre: str) -> dict[str, pl.DataType]:
    """Tipos de columna de una tabla, para construirla sin que polars los adivine."""
    return {columna: definicion.dtype.type for columna, definicion in TABLAS[nombre].columns.items()}


def ruta_cache(rutas: Rutas, nombre: str) -> Path:
    return rutas.cache / "directorio" / f"{nombre}.parquet"


def guardar(rutas: Rutas, nombre: str, tabla: pl.DataFrame) -> None:
    validada = TABLAS[nombre].validate(tabla, lazy=True)
    ruta = ruta_cache(rutas, nombre)
    ruta.parent.mkdir(parents=True, exist_ok=True)
    temporal = ruta.with_suffix(".parquet.tmp")
    validada.write_parquet(temporal, compression="zstd")
    os.replace(temporal, ruta)


def leer(rutas: Rutas) -> dict[str, pl.DataFrame]:
    return {n: pl.read_parquet(r) for n in TABLAS if (r := ruta_cache(rutas, n)).exists()}
