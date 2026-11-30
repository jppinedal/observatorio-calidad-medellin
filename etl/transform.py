"""Une el último dato válido de cada fuente y calcula las tasas que cruzan fuentes.

  - Tasas brutas de mortalidad: defunciones del DANE / población proyectada del DANE.
  - Tasas de reclamos: base de la Supersalud / afiliados de la foto más reciente de la BDUA.
"""

from __future__ import annotations

import polars as pl

from etl.common import esquema, supresion
from etl.common.almacen import Almacen
from etl.common.catalogo import Catalogo
from etl.config import MIN_AFILIADOS_TASA, PREFIJO_EPS_INDIGENA

MORTALIDAD = {
    "mortalidad_general_defunciones": "mortalidad_general_tasa",
    "mortalidad_gran_causa_defunciones": "mortalidad_gran_causa_tasa",
}
RECLAMOS_POR_TERRITORIO = ("reclamos_eps_total", "reclamos_por_macromotivo", "reclamos_por_motivo")
RECLAMOS_POR_EPS = ("reclamos_por_eps", "reclamos_eps_macromotivo")


def combinar(almacen: Almacen, fuentes: list[str]) -> pl.DataFrame:
    tablas = [t for f in fuentes if (t := almacen.leer(f)) is not None]
    if not tablas:
        raise RuntimeError("No hay datos válidos de ninguna fuente")
    return pl.concat([esquema.vacio(), *tablas])


def _como_tasa(cruce: pl.DataFrame, indicador: pl.Expr, factor: int, catalogo: Catalogo) -> pl.DataFrame:
    """Convierte filas de conteo con columna «_den» en filas de tasa."""
    if not cruce.height:
        return esquema.vacio()
    unidades = {i: f["unidad"] for i, f in catalogo.indicadores.items()}
    return (
        cruce.with_columns(indicador_id=indicador)
        .with_columns(
            unidad=pl.col("indicador_id").replace_strict(unidades, return_dtype=pl.String),
            denominador=pl.col("_den"),
            valor=pl.col("numerador") / pl.col("_den") * factor,
        )
        .select(list(esquema.COLUMNAS))
    )


def tasas_mortalidad(df: pl.DataFrame, catalogo: Catalogo) -> pl.DataFrame:
    """Solo años completos: una tasa de pocos meses no es comparable."""
    poblacion = df.filter(pl.col("indicador_id") == "poblacion").select(
        "territorio_cod", "periodo", _den="valor"
    )
    muertes = df.filter(
        pl.col("indicador_id").is_in(list(MORTALIDAD)) & pl.col("fecha_corte").str.ends_with("-12-31")
    )
    cruce = muertes.join(poblacion, on=["territorio_cod", "periodo"], how="inner")
    return _como_tasa(cruce, pl.col("indicador_id").replace_strict(MORTALIDAD), 100000, catalogo)


def afiliados_vigentes(df: pl.DataFrame) -> tuple[pl.DataFrame, pl.DataFrame]:
    """(por EPS, por territorio sin EPS indígenas) de la foto más reciente de la BDUA."""
    bdua = df.filter(pl.col("indicador_id") == "afiliados_bdua")
    bdua = bdua.filter(pl.col("periodo") == pl.col("periodo").max())
    por_eps = bdua.filter(pl.col("eps_codigo").is_not_null()).select(
        "territorio_cod", "eps_codigo", _den="valor"
    )
    indigenas = (
        por_eps.filter(pl.col("eps_codigo").str.starts_with(PREFIJO_EPS_INDIGENA))
        .group_by("territorio_cod")
        .agg(_indigenas=pl.col("_den").sum())
    )
    por_territorio = (
        bdua.filter(pl.col("eps_codigo").is_null())
        .join(indigenas, on="territorio_cod", how="left")
        .select("territorio_cod", _den=pl.col("valor") - pl.col("_indigenas").fill_null(0))
    )
    return por_eps, por_territorio


def tasas_reclamos(df: pl.DataFrame, catalogo: Catalogo) -> pl.DataFrame:
    por_eps, por_territorio = afiliados_vigentes(df)
    cruces = [
        df.filter(pl.col("indicador_id").is_in(RECLAMOS_POR_TERRITORIO))
        .join(por_territorio, on="territorio_cod", how="inner"),
        df.filter(pl.col("indicador_id").is_in(RECLAMOS_POR_EPS))
        .join(por_eps, on=["territorio_cod", "eps_codigo"], how="inner"),
    ]
    tasas = [
        _como_tasa(
            c.filter(pl.col("_den") >= MIN_AFILIADOS_TASA),
            pl.col("indicador_id") + "_tasa", 10000, catalogo,
        )
        for c in cruces
    ]
    return pl.concat(tasas)


def transformar(almacen: Almacen, catalogo: Catalogo, fuentes: list[str]) -> pl.DataFrame:
    base = combinar(almacen, fuentes)
    total = pl.concat([base, tasas_mortalidad(base, catalogo), tasas_reclamos(base, catalogo)])
    total = supresion.aplicar(total, catalogo)
    orden = ["indicador_id", "fuente", "territorio_cod", "ips_codigo_habilitacion", "eps_codigo",
             "eps", "categoria", "fecha_corte", "periodo"]
    return esquema.validar(total.sort(orden, nulls_last=False))
