"""Supresión de celdas pequeñas (n < 5), primaria y complementaria.

Reglas por «tipo_supresion» del catálogo:
  conteo      el conteo (numerador o, si no hay, valor) está entre 1 y 4
  proporcion  el numerador (personas o eventos) o el denominador está entre 1 y 4
  promedio    el denominador (personas) está entre 1 y 4; el numerador es una suma de tiempos
  ninguna     cifras que no describen personas (prestadores, camas, población)

Una celda suprimida conserva la fila, sin valor ni numerador, con «suprimido» en verdadero.
La supresión complementaria evita que una celda única se deduzca restando del total: se indica
en el catálogo con «desgloses», la lista de columnas cuyas partes suman un total publicado.
"""

from __future__ import annotations

import polars as pl

from etl.common.catalogo import Catalogo
from etl.common.esquema import CLAVE
from etl.config import SUPRIMIR_CEROS, UMBRAL_SUPRESION


def es_pequeno(columna: pl.Expr) -> pl.Expr:
    minimo = 0 if SUPRIMIR_CEROS else 1
    return columna.is_not_null() & (columna >= minimo) & (columna < UMBRAL_SUPRESION)


def _ocultar(df: pl.DataFrame, condicion: pl.Expr) -> pl.DataFrame:
    marcada = df.with_columns(_ocultar=condicion.fill_null(False))
    return marcada.with_columns(
        valor=pl.when("_ocultar").then(None).otherwise("valor"),
        numerador=pl.when("_ocultar").then(None).otherwise("numerador"),
        denominador=pl.when(pl.col("_ocultar") & es_pequeno(pl.col("denominador")))
        .then(None)
        .otherwise("denominador"),
        suprimido=pl.col("suprimido") | pl.col("_ocultar"),
    ).drop("_ocultar")


def primaria(df: pl.DataFrame, catalogo: Catalogo) -> pl.DataFrame:
    tipos = {i: f["tipo_supresion"] for i, f in catalogo.indicadores.items()}
    tipo = pl.col("indicador_id").replace_strict(tipos, return_dtype=pl.String)
    num, den = pl.col("numerador"), pl.col("denominador")
    conteo = pl.coalesce(num, pl.col("valor"))
    condicion = (
        pl.when(tipo == "conteo").then(es_pequeno(conteo))
        .when(tipo == "proporcion").then(es_pequeno(num) | es_pequeno(den))
        .when(tipo == "promedio").then(es_pequeno(den))
        .otherwise(False)
    )
    return _ocultar(df, condicion)


def complementaria(df: pl.DataFrame, catalogo: Catalogo) -> pl.DataFrame:
    """Si en un desglose queda una sola celda oculta, oculta también la siguiente más pequeña."""
    reglas = [
        (indicador, columna)
        for indicador, ficha in catalogo.indicadores.items()
        for columna in ficha.get("desgloses", [])
    ]
    cambiado = True
    while cambiado:
        cambiado = False
        for indicador, columna in reglas:
            # El nombre de la EPS cambia junto con su código: se excluyen juntos.
            fuera = {columna, "eps"} if columna == "eps_codigo" else {columna}
            grupo = [c for c in CLAVE if c not in fuera]
            partes = df.filter((pl.col("indicador_id") == indicador) & pl.col(columna).is_not_null())
            if not partes.height:
                continue
            solas = (
                partes.group_by(grupo)
                .agg(ocultas=pl.col("suprimido").sum())
                .filter(pl.col("ocultas") == 1)
            )
            if not solas.height:
                continue
            candidatas = (
                partes.join(solas.select(grupo), on=grupo, how="semi", nulls_equal=True)
                .with_columns(_n=pl.coalesce("numerador", "valor"))
                .filter(~pl.col("suprimido") & (pl.col("_n") > 0))
                .sort("_n", columna)
                .unique(subset=grupo, keep="first", maintain_order=True)
                .select(CLAVE)
            )
            if not candidatas.height:
                continue
            df = df.join(
                candidatas.with_columns(_extra=pl.lit(True)),
                on=list(CLAVE), how="left", nulls_equal=True, maintain_order="left",
            )
            df = _ocultar(df, pl.col("_extra")).drop("_extra")
            cambiado = True
    return df


def aplicar(df: pl.DataFrame, catalogo: Catalogo) -> pl.DataFrame:
    if not df.height:
        return df
    return complementaria(primaria(df, catalogo), catalogo).select(df.columns)
