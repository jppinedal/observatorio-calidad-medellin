"""Afiliados al sistema de salud (BDUA, ADRES) por territorio y EPS.

La BDUA publicada es una foto sin columna de periodo: cada corrida guarda la del mes y
conserva las anteriores.
"""

from __future__ import annotations

from datetime import datetime, timezone

import polars as pl

from etl.common.contexto import Contexto
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN

FUENTE = "adres_bdua"
DATASETS = {"tq4m-hmg2": "sum(cantidad)", "d7a5-cnra": "sum(cantidad::number)"}
URL = "https://www.datos.gov.co/d/tq4m-hmg2"
FILTROS = {
    MEDELLIN: "dpr_nombre='ANTIOQUIA' and mnc_nombre='MEDELLIN'",
    ANTIOQUIA: "dpr_nombre='ANTIOQUIA'",
    COLOMBIA: None,
}
# Rangos plausibles del total: protegen contra un filtro que deje de coincidir.
RANGOS = {MEDELLIN: (1.5e6, 4e6), ANTIOQUIA: (4e6, 10e6), COLOMBIA: (35e6, 65e6)}


def fecha_actualizacion(ctx: Contexto) -> str:
    """Fecha de la foto: la más antigua de las dos actualizaciones."""
    sellos = [ctx.sesion.soda_metadatos(d)["rowsUpdatedAt"] for d in DATASETS]
    return datetime.fromtimestamp(min(sellos), timezone.utc).date().isoformat()


def extraer(ctx: Contexto) -> pl.DataFrame:
    corte = fecha_actualizacion(ctx)
    periodo = corte[:7]
    salida = ctx.constructor(FUENTE, URL)
    for territorio, filtro in FILTROS.items():
        por_eps: dict[str, dict] = {}
        for dataset, suma in DATASETS.items():
            consulta = {"select": f"ent_id, max(ent_nombre) as nombre, {suma} as total",
                        "group": "ent_id"}
            if filtro:
                consulta["where"] = filtro
            for f in ctx.sesion.soda(dataset, **consulta):
                eps = por_eps.setdefault(f["ent_id"].strip(), {"nombre": f["nombre"], "total": 0})
                eps["total"] += int(float(f["total"]))
        total = sum(e["total"] for e in por_eps.values())
        minimo, maximo = RANGOS[territorio]
        if not minimo <= total <= maximo:
            raise RuntimeError(f"Total de afiliados fuera de rango para {territorio}: {total}")
        salida.agregar("afiliados_bdua", territorio, periodo, corte, valor=total)
        for codigo, eps in sorted(por_eps.items()):
            salida.agregar("afiliados_bdua", territorio, periodo, corte, valor=eps["total"],
                           eps=eps["nombre"], eps_codigo=codigo)
    nuevas = salida.tabla()
    if ctx.previo is None:
        return nuevas
    return pl.concat([ctx.previo.filter(pl.col("periodo") != periodo), nuevas])
