"""Normalización de periodos y fechas de corte."""

from __future__ import annotations

import calendar
import re
from datetime import date

MESES = {
    "enero": 1, "febrero": 2, "marzo": 3, "abril": 4, "mayo": 5, "junio": 6,
    "julio": 7, "agosto": 8, "septiembre": 9, "setiembre": 9, "octubre": 10,
    "noviembre": 11, "diciembre": 12,
}
MESES_ABREVIADOS = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
}


def fin_de_mes(anio: int, mes: int) -> str:
    return date(anio, mes, calendar.monthrange(anio, mes)[1]).isoformat()


def periodo_sispro(crudo: object) -> tuple[str, str]:
    """Convierte '202603', '20260930', '2025-06', '2016-1' o '2024' en (periodo, fecha_corte)."""
    original = str(crudo).strip()
    if m := re.fullmatch(r"(\d{4})-([12])", original):  # semestre
        return semestre(int(m.group(1)), int(m.group(2)))
    texto = original.replace("-", "")
    if re.fullmatch(r"\d{4}", texto):
        return texto, f"{texto}-12-31"
    if re.fullmatch(r"\d{6}(\d{2})?", texto):
        anio, mes = int(texto[:4]), int(texto[4:6])
        if 1 <= mes <= 12:
            return f"{anio:04d}-{mes:02d}", fin_de_mes(anio, mes)
    raise ValueError(f"Periodo no reconocido: {crudo!r}")


def semestre(anio: int, numero: int) -> tuple[str, str]:
    return f"{anio}-S{numero}", fin_de_mes(anio, 6 if numero == 1 else 12)


def corte_reps(texto: str) -> str:
    """'Fecha corte REPS: Mar 12 2026  3:11PM' -> '2026-03-12'."""
    m = re.search(r"([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})", texto)
    if not m or m.group(1).lower() not in MESES_ABREVIADOS:
        raise ValueError(f"Fecha de corte del REPS no reconocida: {texto!r}")
    return date(int(m.group(3)), MESES_ABREVIADOS[m.group(1).lower()], int(m.group(2))).isoformat()
