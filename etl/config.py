"""Constantes y rutas del ETL."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]

MEDELLIN = "05001"
ANTIOQUIA = "05"
COLOMBIA = "00"
TERRITORIOS = {MEDELLIN: "Medellín", ANTIOQUIA: "Antioquia", COLOMBIA: "Colombia"}

DIMENSIONES = (
    "seguridad_efectividad",
    "mortalidad",
    "urgencias_traslados",
    "percepcion_experiencia",
    "oferta",
    "contexto",  # denominadores (población, afiliados)
)

# Privacidad: se oculta toda celda cuyo conteo de personas o eventos sea menor que el umbral.
UMBRAL_SUPRESION = 5
SUPRIMIR_CEROS = False  # un cero no identifica a nadie
# Las EPS indígenas (códigos EPSI…) quedan fuera de las tasas de reclamos, como en el informe oficial.
PREFIJO_EPS_INDIGENA = "EPSI"
# Tasas por EPS: por debajo de este número de afiliados en el territorio no se calculan (inestables).
MIN_AFILIADOS_TASA = 1000

# Una extracción que traiga menos de esta fracción de las filas anteriores se descarta.
FRACCION_MINIMA_FILAS = 0.5

USER_AGENT = "observatorio-calidad-medellin-etl/0.1"


@dataclass(frozen=True)
class Rutas:
    """Rutas del proyecto. Se puede cambiar la raíz en las pruebas."""

    raiz: Path = RAIZ

    @property
    def cache(self) -> Path:
        return self.raiz / "data" / "cache"

    @property
    def estado(self) -> Path:
        return self.raiz / "data" / "estado_fuentes.json"

    @property
    def catalogo(self) -> Path:
        return self.raiz / "data" / "indicadores.json"

    @property
    def pdf_csv(self) -> Path:
        return self.raiz / "data" / "pdf_csv"

    @property
    def manual(self) -> Path:
        return self.raiz / "data" / "manual"

    @property
    def tmp(self) -> Path:
        return self.raiz / "data" / "tmp"

    @property
    def diccionario(self) -> Path:
        return self.raiz / "docs" / "diccionario-datos.md"

    @property
    def publico(self) -> Path:
        return self.raiz / "public" / "data"
