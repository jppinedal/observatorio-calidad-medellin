"""Datos mínimos para las pruebas. Ninguna usa la red."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from etl.common.catalogo import Catalogo  # noqa: E402
from etl.common.esquema import Constructor  # noqa: E402


def ficha(identificador, supresion="conteo", dimension="percepcion_experiencia", **extra):
    return {"id": identificador, "dimension": dimension, "unidad": "casos",
            "tipo_supresion": supresion, **extra}


@pytest.fixture
def catalogo() -> Catalogo:
    return Catalogo(
        {
            "indicadores": [
                ficha("conteo"),
                ficha("por_categoria", desgloses=["categoria"]),
                ficha("por_eps_y_categoria", desgloses=["categoria", "eps_codigo"]),
                ficha("proporcion", "proporcion", desgloses=["ips_codigo_habilitacion"]),
                ficha("promedio", "promedio"),
                ficha("libre", "ninguna", "oferta"),
            ]
        }
    )


@pytest.fixture
def constructor(catalogo) -> Constructor:
    return Constructor(catalogo, "prueba", "https://ejemplo.test/fuente")
