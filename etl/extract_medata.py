"""MEData: registros de atención de urgencias en el sitio del evento (atención prehospitalaria).

El archivo trae un registro por caso, con datos personales. Se agrega con DuckDB y se borra.
La serie tiene problemas conocidos (duplicados, columnas corridas, meses faltantes y un
salto en 2022), así que se publican conteos de registros, no de personas atendidas.
"""

from __future__ import annotations

from pathlib import Path

import duckdb
import polars as pl

from etl.common.comunas import territorio_comuna
from etl.common.contexto import Contexto
from etl.common.periodos import fin_de_mes
from etl.config import MEDELLIN

FUENTE = "medata_aph"
URL = (
    "https://medata.app.medellin.gov.co/sites/default/files/distribution/1-026-22-000299/"
    "atencion_situaciones_urgencias.csv"
)
NATURALEZA = """
    CASE
        WHEN "Naturaleza Evento" ILIKE 'Accidente de tr%' THEN 'Accidente de tránsito'
        WHEN "Naturaleza Evento" ILIKE 'Emergencia M%' THEN 'Emergencia médica'
        ELSE 'Sin información'
    END
"""
FINALIZACIONES = ("Regulado", "No regulado", "Alta en el sitio", "Se niega al traslado",
                  "Fallece en la atención")


def agregar(ruta: Path) -> dict:
    """Conteos por año, sin los registros marcados como duplicados."""
    con = duckdb.connect()
    validas = ", ".join(f"'{v}'" for v in FINALIZACIONES)
    con.execute(
        f"""
        CREATE TEMP TABLE casos AS
        SELECT
            TRY_CAST(substr("Fecha del Incidente", 1, 4) AS INTEGER) AS anio,
            substr("Fecha del Incidente", 1, 7) AS mes,
            {NATURALEZA} AS naturaleza,
            CASE WHEN "Finalización" IN ({validas}) THEN "Finalización"
                 ELSE 'Sin dato o dato inválido' END AS finalizacion,
            coalesce(nullif(regexp_extract("Comuna", '^Comuna (\\d+)', 1), ''), '99') AS comuna
        FROM read_csv(?, header=true, all_varchar=true)
        WHERE "Estado" IS DISTINCT FROM 'Duplicado'
        """,
        [str(ruta)],
    )
    resultado = {
        "total": con.execute("SELECT anio, count(*) FROM casos GROUP BY anio ORDER BY anio").fetchall(),
        "meses": con.execute("SELECT anio, count(DISTINCT mes), max(mes) FROM casos GROUP BY anio ORDER BY anio").fetchall(),
    }
    for columna in ("naturaleza", "finalizacion", "comuna"):
        resultado[columna] = con.execute(
            f"SELECT anio, {columna}, count(*) FROM casos GROUP BY ALL ORDER BY ALL"
        ).fetchall()
    con.close()
    return resultado


def extraer(ctx: Contexto) -> pl.DataFrame:
    ruta = ctx.sesion.descargar(URL, ctx.rutas.tmp / "aph.csv")
    try:
        datos = agregar(ruta)
    finally:
        ruta.unlink(missing_ok=True)  # no quedan registros individuales

    if not datos["total"] or any(anio is None for anio, _ in datos["total"]):
        raise RuntimeError("Hay registros de atención prehospitalaria sin fecha reconocible")
    cortes = {anio: fin_de_mes(anio, int(ultimo[5:7])) for anio, _, ultimo in datos["meses"]}
    salida = ctx.constructor(FUENTE, URL)
    for anio, n in datos["total"]:
        salida.agregar("aph_registros", MEDELLIN, str(anio), cortes[anio], valor=n, numerador=n)
    for anio, meses, _ in datos["meses"]:
        salida.agregar("aph_meses_con_datos", MEDELLIN, str(anio), cortes[anio], valor=meses)
    for columna in ("naturaleza", "finalizacion"):
        for anio, categoria, n in datos[columna]:
            salida.agregar(
                f"aph_registros_{columna}", MEDELLIN, str(anio), cortes[anio], valor=n,
                numerador=n, categoria=categoria,
            )
    # Los códigos de comuna fuera de la lista oficial se suman en «sin información».
    por_comuna: dict[tuple[int, str, str], int] = {}
    for anio, codigo, n in datos["comuna"]:
        clave = (anio, *territorio_comuna(codigo))
        por_comuna[clave] = por_comuna.get(clave, 0) + n
    for (anio, territorio_cod, nombre), n in sorted(por_comuna.items()):
        salida.agregar(
            "aph_registros_comuna", territorio_cod, str(anio), cortes[anio], valor=n,
            numerador=n, territorio=nombre,
        )
    return salida.tabla()
