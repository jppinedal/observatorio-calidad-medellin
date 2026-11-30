"""Mortalidad materna por municipio (Gobernación de Antioquia, datos.gov.co).

Publica cada año con al menos 5 muertes y el acumulado de los tres últimos años. Como las
cifras anuales de Medellín suelen ser menores de 5, el acumulado es el dato comparable.
Solo se publica una ventana de tres años: varias ventanas solapadas permitirían deducir los
años ocultos restando.
"""

from __future__ import annotations

import polars as pl

from etl.common.contexto import Contexto
from etl.config import ANTIOQUIA, MEDELLIN, UMBRAL_SUPRESION

FUENTE = "gobant_materna"
DATASET = "22wy-39ih"
URL = f"https://www.datos.gov.co/d/{DATASET}"
VENTANA = 3
PRIMER_ANIO = 2005  # el dataset empieza en 2005
FACTOR = 100000
FILTROS = {MEDELLIN: f"codigomunicipio='{MEDELLIN}'", ANTIOQUIA: None}


def anios_a_ocultar(casos: dict[int, int], ventana: list[int]) -> set[int]:
    """Años de la ventana que hay que ocultar para que no se deduzcan del acumulado.

    Si solo un año queda bajo el umbral, se oculta además el siguiente más pequeño.
    """
    pequenos = {a for a in ventana if 0 < casos[a] < UMBRAL_SUPRESION}
    if len(pequenos) == 1:
        resto = [a for a in ventana if a not in pequenos and casos[a] > 0]
        if resto:
            pequenos.add(min(resto, key=lambda a: (casos[a], a)))
    return pequenos


def extraer(ctx: Contexto) -> pl.DataFrame:
    salida = ctx.constructor(FUENTE, URL)
    for territorio, filtro in FILTROS.items():
        consulta = {
            "select": ("anio, sum(numerocasos) as casos, sum(numeropoblacionobjetivo) as nacidos, "
                       "count(*) as municipios"),
            "group": "anio",
        }
        if filtro:
            consulta["where"] = filtro
        filas = {int(f["anio"]): (int(float(f["casos"])), int(float(f["nacidos"])))
                 for f in ctx.sesion.soda(DATASET, **consulta)}
        anios = sorted(a for a in filas if a >= PRIMER_ANIO)
        ventana = anios[-VENTANA:]
        if len(ventana) < VENTANA or ventana[-1] - ventana[0] != VENTANA - 1:
            raise RuntimeError(f"No hay {VENTANA} años consecutivos de mortalidad materna")
        casos = {a: filas[a][0] for a in anios}
        ocultos = anios_a_ocultar(casos, ventana)

        def agregar(periodo, corte, n, nacidos, oculto=False, territorio=territorio):
            salida.agregar(
                "mortalidad_materna", territorio, periodo, corte,
                valor=None if oculto else n / nacidos * FACTOR,
                numerador=None if oculto else n, denominador=nacidos,
            )
            if oculto:
                salida.filas[-1]["suprimido"] = True

        for anio in anios:
            agregar(str(anio), f"{anio}-12-31", *filas[anio], oculto=anio in ocultos)
        agregar(
            f"{ventana[0]}-{ventana[-1]}", f"{ventana[-1]}-12-31",
            sum(filas[a][0] for a in ventana), sum(filas[a][1] for a in ventana),
        )
    return salida.tabla()
