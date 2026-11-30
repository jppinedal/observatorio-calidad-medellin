"""Lo que recibe cada extractor."""

from __future__ import annotations

from dataclasses import dataclass, field

import polars as pl

from etl.common.catalogo import Catalogo
from etl.common.esquema import Constructor
from etl.common.http import Sesion
from etl.config import Rutas


@dataclass
class Contexto:
    rutas: Rutas
    catalogo: Catalogo
    sesion: Sesion
    previo: pl.DataFrame | None = None
    meta_previa: dict = field(default_factory=dict)
    meta: dict = field(default_factory=dict)
    avisos: list[str] = field(default_factory=list)

    def constructor(self, fuente: str, url_fuente: str) -> Constructor:
        return Constructor(self.catalogo, fuente, url_fuente)
