"""Códigos de comunas y corregimientos de Medellín."""

from __future__ import annotations

from etl.config import MEDELLIN

COMUNAS = {
    "01": "Popular", "02": "Santa Cruz", "03": "Manrique", "04": "Aranjuez", "05": "Castilla",
    "06": "Doce de Octubre", "07": "Robledo", "08": "Villa Hermosa", "09": "Buenos Aires",
    "10": "La Candelaria", "11": "Laureles Estadio", "12": "La América", "13": "San Javier",
    "14": "El Poblado", "15": "Guayabal", "16": "Belén", "50": "San Sebastián de Palmitas",
    "60": "San Cristóbal", "70": "Altavista", "80": "San Antonio de Prado", "90": "Santa Elena",
}
SIN_INFORMACION = "99"


def territorio_comuna(codigo: str) -> tuple[str, str]:
    """(territorio_cod, nombre) de una comuna; «99» agrupa lo que no tiene comuna."""
    codigo = codigo.zfill(2)
    if codigo not in COMUNAS:
        return f"{MEDELLIN}-C{SIN_INFORMACION}", "Sin información de comuna"
    tipo = "Corregimiento" if int(codigo) >= 50 else "Comuna"
    return f"{MEDELLIN}-C{codigo}", f"{tipo} {int(codigo)} · {COMUNAS[codigo]}"
