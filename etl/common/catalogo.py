"""Lectura del catálogo de indicadores (data/indicadores.json)."""

from __future__ import annotations

import json
from pathlib import Path

TIPOS_SUPRESION = ("conteo", "proporcion", "promedio", "ninguna")


class Catalogo:
    def __init__(self, contenido: dict) -> None:
        self.contenido = contenido
        self.indicadores: dict[str, dict] = {i["id"]: i for i in contenido["indicadores"]}
        if len(self.indicadores) != len(contenido["indicadores"]):
            raise ValueError("Hay identificadores de indicador repetidos en el catálogo")
        for ficha in self.indicadores.values():
            if ficha["tipo_supresion"] not in TIPOS_SUPRESION:
                raise ValueError(f"tipo_supresion no válido en {ficha['id']}")

    @classmethod
    def cargar(cls, ruta: Path) -> "Catalogo":
        return cls(json.loads(ruta.read_text(encoding="utf-8")))

    def __getitem__(self, indicador_id: str) -> dict:
        try:
            return self.indicadores[indicador_id]
        except KeyError:
            raise KeyError(f"El indicador {indicador_id!r} no está en el catálogo") from None
