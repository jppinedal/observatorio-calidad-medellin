"""Esquema común en formato largo y su validación con pandera."""

from __future__ import annotations

import pandera.polars as pa
import polars as pl

from etl.common.catalogo import Catalogo
from etl.config import DIMENSIONES, TERRITORIOS

# Columnas pedidas en el encargo.
COLUMNAS_BASE: dict[str, pl.DataType] = {
    "indicador_id": pl.String,
    "dimension": pl.String,
    "fuente": pl.String,
    "territorio_cod": pl.String,
    "territorio": pl.String,
    "ips_codigo_habilitacion": pl.String,
    "ips_nombre": pl.String,
    "eps": pl.String,
    "periodo": pl.String,
    "valor": pl.Float64,
    "numerador": pl.Float64,
    "denominador": pl.Float64,
    "unidad": pl.String,
    "fecha_corte": pl.String,
    "es_preliminar": pl.Boolean,
    "url_fuente": pl.String,
}
# Extensiones: código de EPS para cruzar fuentes, desglose, cobertura del reporte, reportes
# excluidos por inconsistentes y supresión.
COLUMNAS_EXTRA: dict[str, pl.DataType] = {
    "eps_codigo": pl.String,
    "categoria": pl.String,
    "n_reportantes": pl.Int64,
    "n_excluidos": pl.Int64,
    "suprimido": pl.Boolean,
}
COLUMNAS = {**COLUMNAS_BASE, **COLUMNAS_EXTRA}

# Columnas que identifican una fila de forma única.
CLAVE = (
    "indicador_id", "fuente", "territorio_cod", "ips_codigo_habilitacion",
    "eps", "eps_codigo", "categoria", "periodo",
)
OBLIGATORIAS = (
    "indicador_id", "dimension", "fuente", "territorio_cod", "territorio", "periodo",
    "unidad", "fecha_corte", "es_preliminar", "url_fuente", "suprimido",
)


def _columna(nombre: str) -> pa.Column:
    tipo = COLUMNAS[nombre]
    comprobaciones: list[pa.Check] = []
    if nombre == "dimension":
        comprobaciones.append(pa.Check.isin(DIMENSIONES))
    elif nombre == "periodo":
        comprobaciones.append(pa.Check.str_matches(r"^\d{4}(-(0[1-9]|1[0-2])|-S[12]|-\d{4})?$"))
    elif nombre == "fecha_corte":
        comprobaciones.append(pa.Check.str_matches(r"^\d{4}-\d{2}-\d{2}$"))
    elif nombre == "territorio_cod":
        comprobaciones.append(pa.Check.str_matches(r"^(00|05|05001|05001-C\d{2})$"))
    elif nombre == "ips_codigo_habilitacion":
        comprobaciones.append(pa.Check.str_matches(r"^\d{12}$"))
    elif nombre in ("valor", "numerador", "denominador", "n_reportantes", "n_excluidos"):
        comprobaciones.append(pa.Check.ge(0))
    return pa.Column(tipo, checks=comprobaciones, nullable=nombre not in OBLIGATORIAS)


ESQUEMA = pa.DataFrameSchema(
    {nombre: _columna(nombre) for nombre in COLUMNAS},
    strict=True,  # ninguna columna adicional: así no se cuelan datos personales
    ordered=True,
)


def vacio() -> pl.DataFrame:
    return pl.DataFrame(schema=COLUMNAS)


def validar(df: pl.DataFrame) -> pl.DataFrame:
    validado = ESQUEMA.validate(df, lazy=True)
    repetidas = validado.filter(pl.struct(CLAVE).is_duplicated())
    if repetidas.height:
        muestra = repetidas.select(CLAVE).head(3).to_dicts()
        raise ValueError(f"{repetidas.height} filas con clave repetida, por ejemplo: {muestra}")
    return validado


class Constructor:
    """Arma filas del esquema común tomando dimensión y unidad del catálogo."""

    def __init__(self, catalogo: Catalogo, fuente: str, url_fuente: str) -> None:
        self.catalogo = catalogo
        self.fuente = fuente
        self.url_fuente = url_fuente
        self.filas: list[dict] = []

    def agregar(
        self,
        indicador_id: str,
        territorio_cod: str,
        periodo: str,
        fecha_corte: str,
        *,
        valor: float | None = None,
        numerador: float | None = None,
        denominador: float | None = None,
        territorio: str | None = None,
        ips_codigo: str | None = None,
        ips_nombre: str | None = None,
        eps: str | None = None,
        eps_codigo: str | None = None,
        categoria: str | None = None,
        n_reportantes: int | None = None,
        n_excluidos: int | None = None,
        es_preliminar: bool = False,
        url_fuente: str | None = None,
    ) -> None:
        ficha = self.catalogo[indicador_id]
        self.filas.append(
            {
                "indicador_id": indicador_id,
                "dimension": ficha["dimension"],
                "fuente": self.fuente,
                "territorio_cod": territorio_cod,
                "territorio": territorio or TERRITORIOS[territorio_cod],
                "ips_codigo_habilitacion": ips_codigo,
                "ips_nombre": ips_nombre,
                "eps": eps,
                "periodo": periodo,
                "valor": None if valor is None else float(valor),
                "numerador": None if numerador is None else float(numerador),
                "denominador": None if denominador is None else float(denominador),
                "unidad": ficha["unidad"],
                "fecha_corte": fecha_corte,
                "es_preliminar": es_preliminar,
                "url_fuente": url_fuente or self.url_fuente,
                "eps_codigo": eps_codigo,
                "categoria": categoria,
                "n_reportantes": None if n_reportantes is None else int(n_reportantes),
                "n_excluidos": None if n_excluidos is None else int(n_excluidos),
                "suprimido": False,
            }
        )

    def tabla(self) -> pl.DataFrame:
        if not self.filas:
            return vacio()
        return pl.DataFrame(self.filas, schema=COLUMNAS)
