"""Consultas al REPS de datos abiertos que comparten varios extractores."""

from __future__ import annotations

from etl.common.http import Sesion
from etl.config import MEDELLIN

SEDES = "c36g-9fc2"
CLASES = {
    "ips": "Instituciones Prestadoras de Servicios de Salud - IPS",
    "transporte": "Transporte Especial de Pacientes",
}


def filtro_instituciones(municipio: str = MEDELLIN) -> str:
    """Sedes del municipio cuyo prestador es una persona jurídica (NIT) de tipo IPS o transporte."""
    clases = ", ".join(f"'{c}'" for c in CLASES.values())
    return f"municipiosede='{municipio}' and tipoid='NI' and claseprestador in({clases})"


def prestadores_institucionales(sesion: Sesion) -> set[str]:
    """Códigos de prestador (10 dígitos) que se pueden mostrar con nombre propio.

    SISPRO también recibe reportes de profesionales independientes: son personas naturales y
    su detalle no se publica. Lo que no se pueda confirmar como institución queda fuera.
    """
    filas = sesion.soda(
        SEDES, select="codigoprestador", where=filtro_instituciones(), group="codigoprestador"
    )
    codigos = {f["codigoprestador"].zfill(10) for f in filas}
    if len(codigos) < 300:
        raise RuntimeError(f"El REPS devolvió solo {len(codigos)} instituciones en Medellín")
    return codigos
