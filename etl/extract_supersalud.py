"""Reclamos en salud de la Supersalud.

1. Informe mensual (XLSX): tasa oficial por 10.000 afiliados de Medellín, Antioquia y Colombia.
2. Base semestral (un registro por reclamo): se agrega con DuckDB y el archivo crudo se borra.
   Tiene datos sensibles; nunca se guarda ni se imprime un registro. Un semestre solo se
   vuelve a descargar si el portal lo actualiza.
"""

from __future__ import annotations

import html
import re
import shutil
import urllib.parse
import zipfile
from pathlib import Path

import duckdb
import openpyxl
import polars as pl

from etl.common.contexto import Contexto
from etl.common.periodos import MESES, fin_de_mes, semestre
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN, PREFIJO_EPS_INDIGENA

FUENTE = "supersalud_reclamos"
PAGINA_INFORMES = (
    "https://www.supersalud.gov.co/es-co/Paginas/Protecci%C3%B3n%20al%20Usuario/"
    "reportes-de-peticiones-quejas-reclamos-o-denuncias.aspx"
)
PORTAL = "https://mapas.supersalud.gov.co/arcgisportal/sharing/rest"
URL_BASE = "https://mapas.supersalud.gov.co/arcgisportal/home/item.html?id="
SEMESTRES = 2  # semestres más recientes de la base
REGIMENES = ("RÉGIMEN CONTRIBUTIVO", "RÉGIMEN SUBSIDIADO")
INDICADORES_BASE = (
    "reclamos_eps_total", "reclamos_por_eps", "reclamos_por_macromotivo",
    "reclamos_por_motivo", "reclamos_eps_macromotivo",
)
COLUMNAS_BASE = {
    "mes": "mes", "afec_cod_depto": "depto", "afec_cod_mpio": "mpio", "ent_cod_sns": "eps_codigo",
    "ent_nombre": "eps", "ent_tipovig_sns": "tipo", "macromotivo": "macromotivo",
    "motivo_general": "motivo",
}


# --- Informe mensual -----------------------------------------------------------------

def informe_mas_reciente(pagina: str) -> tuple[str, int, int]:
    """(url, año, mes) del archivo «PQRD y solicitudes de información <mes> <año>»."""
    candidatos = []
    for href in re.findall(r'href="([^"]+\.xlsx)"', pagina):
        ruta = urllib.parse.unquote(html.unescape(href))
        m = re.search(r"PQRD y solicitudes de informaci[óo]n\s+(\w+)\s+(\d{4})\.xlsx$", ruta, re.I)
        if m and m.group(1).lower() in MESES:
            url = urllib.parse.quote(ruta, safe=":/")
            candidatos.append((int(m.group(2)), MESES[m.group(1).lower()], url))
    if not candidatos:
        raise RuntimeError("La página de la Supersalud no enlaza el informe mensual esperado")
    anio, mes, url = max(candidatos)
    return urllib.parse.urljoin(PAGINA_INFORMES, url), anio, mes


def _texto(valor: object) -> str:
    return " ".join(str(valor).split()) if valor is not None else ""


def _tabla(filas: list[tuple], es_encabezado) -> tuple[list[str], list[tuple]]:
    """Devuelve el encabezado y las filas hasta la primera que empieza por «TOTAL» (incluida)."""
    for i, fila in enumerate(filas):
        encabezado = [_texto(c).upper() for c in fila]
        if es_encabezado(encabezado):
            cuerpo = []
            for siguiente in filas[i + 1:]:
                cuerpo.append(siguiente)
                if any(_texto(c).upper().startswith("TOTAL") for c in siguiente[:3]):
                    return encabezado, cuerpo
    raise RuntimeError("No se encontró una tabla esperada en el informe mensual")


def _columna(encabezado: list[str], contiene: str) -> int:
    for i, nombre in enumerate(encabezado):
        if contiene in nombre:
            return i
    raise RuntimeError(f"Falta la columna «{contiene}» en el informe mensual")


def leer_informe(ruta: Path) -> dict:
    libro = openpyxl.load_workbook(ruta, read_only=True, data_only=True)
    filas = list(libro["TASA AÑO CORRIDO"].iter_rows(values_only=True))
    libro.close()
    salida: dict[str, tuple[float, float, float]] = {}

    def registrar(territorio, fila, encabezado):
        reclamos = float(fila[_columna(encabezado, "TOTAL RECLAMOS")])
        afiliados = float(fila[_columna(encabezado, "AFILIADOS")])
        tasa = reclamos / afiliados * 10000
        publicada = fila[_columna(encabezado, "TASA AÑO")]
        if isinstance(publicada, (int, float)) and abs(publicada - tasa) > 0.05:
            raise RuntimeError(f"La tasa publicada de {territorio} no coincide con sus componentes")
        salida[territorio] = (reclamos, afiliados, tasa)

    encabezado, cuerpo = _tabla(filas, lambda e: "DEPARTAMENTO" in e and any("AFILIADOS" in c for c in e))
    col = encabezado.index("DEPARTAMENTO")
    antioquia = [f for f in cuerpo if _texto(f[col]).upper() == "ANTIOQUIA"]
    if len(antioquia) != 1:
        raise RuntimeError("No hay una fila única de Antioquia en el informe mensual")
    registrar(ANTIOQUIA, antioquia[0], encabezado)
    registrar(COLOMBIA, cuerpo[-1], encabezado)

    encabezado, cuerpo = _tabla(filas, lambda e: "COD_MPIO" in e)
    col = encabezado.index("COD_MPIO")
    medellin = [f for f in cuerpo if _texto(f[col]).zfill(5) == MEDELLIN]
    if len(medellin) != 1:
        raise RuntimeError("No hay una fila única de Medellín en el informe mensual")
    registrar(MEDELLIN, medellin[0], encabezado)

    return salida


def _informe(ctx: Contexto, salida) -> None:
    url, anio, mes = informe_mas_reciente(ctx.sesion.texto(PAGINA_INFORMES))
    ruta = ctx.sesion.descargar(url, ctx.rutas.tmp / "reclamos_informe.xlsx")
    datos = leer_informe(ruta)
    ruta.unlink()
    for territorio, (reclamos, afiliados, tasa) in datos.items():
        salida.agregar(
            "reclamos_tasa_oficial", territorio, f"{anio}-{mes:02d}", fin_de_mes(anio, mes),
            valor=tasa, numerador=reclamos, denominador=afiliados, url_fuente=url,
        )
    ctx.meta["informe_mensual"] = url


# --- Base semestral ------------------------------------------------------------------

def semestres_disponibles(ctx: Contexto) -> list[dict]:
    """Ítems descargables (TXT comprimido o CSV) por semestre, del más reciente al más antiguo."""
    respuesta = ctx.sesion.json(
        f"{PORTAL}/search",
        params={"q": 'title:"Reclamos en Salud" AND (type:"CSV Collection" OR type:"CSV")',
                "num": 100, "f": "json"},
    )
    encontrados: dict[tuple[int, int], dict] = {}
    for item in respuesta["results"]:
        m = re.search(r"(Primer|Segundo)\s+Semestre\s+(\d{4})", item["title"], re.I)
        if not m or item.get("owner") != "Supersalud":
            continue
        clave = (int(m.group(2)), 1 if m.group(1).lower() == "primer" else 2)
        comprimido = item["type"] == "CSV Collection"
        if clave not in encontrados or comprimido:  # se prefiere el comprimido
            encontrados[clave] = {"anio": clave[0], "numero": clave[1], "id": item["id"],
                                  "modificado": item["modified"], "comprimido": comprimido}
    if not encontrados:
        raise RuntimeError("El portal de la Supersalud no lista bases semestrales")
    return [encontrados[k] for k in sorted(encontrados, reverse=True)]


def agregar_base(ruta_texto: Path) -> dict:
    """Agrega el archivo plano. Devuelve solo conteos."""
    con = duckdb.connect()
    columnas = ", ".join(f'trim("{origen}") AS {destino}' for origen, destino in COLUMNAS_BASE.items())
    con.execute(
        f"CREATE TEMP TABLE crudo AS SELECT {columnas} FROM read_csv(?, delim=';', header=true, "
        "all_varchar=true, quote='\"', strict_mode=false, null_padding=true, parallel=false)",
        [str(ruta_texto)],
    )
    total_filas = con.execute("SELECT count(*) FROM crudo").fetchone()[0]
    meses = [r[0] for r in con.execute("SELECT DISTINCT TRY_CAST(mes AS INTEGER) FROM crudo ORDER BY 1").fetchall()]
    con.execute(
        "CREATE TEMP TABLE eps AS SELECT lpad(depto, 2, '0') AS depto, lpad(mpio, 5, '0') AS mpio, "
        "eps_codigo, eps, tipo, coalesce(macromotivo, 'Sin información') AS macromotivo, "
        "coalesce(motivo, 'Sin información') AS motivo FROM crudo "
        "WHERE tipo IN (SELECT unnest(?)) AND NOT starts_with(eps_codigo, ?)",
        [list(REGIMENES), PREFIJO_EPS_INDIGENA],
    )
    filtros = {MEDELLIN: f"mpio = '{MEDELLIN}'", ANTIOQUIA: f"depto = '{ANTIOQUIA}'", COLOMBIA: "true"}
    eps_etiqueta = (
        "max(eps) || CASE max(tipo) WHEN 'RÉGIMEN CONTRIBUTIVO' THEN ' · contributivo' "
        "ELSE ' · subsidiado' END"
    )
    conteos: dict[str, list[tuple]] = {i: [] for i in INDICADORES_BASE}
    for territorio, filtro in filtros.items():
        def consulta(seleccion: str, grupo: str | None, filtro=filtro):
            sql = f"SELECT {seleccion} count(*) FROM eps WHERE {filtro}"
            return con.execute(sql + (f" GROUP BY {grupo}" if grupo else "")).fetchall()

        (total,), = consulta("", None)
        conteos["reclamos_eps_total"].append((territorio, None, None, None, total))
        for codigo, nombre, n in consulta(f"eps_codigo, {eps_etiqueta},", "eps_codigo"):
            conteos["reclamos_por_eps"].append((territorio, codigo, nombre, None, n))
        for categoria, n in consulta("macromotivo,", "macromotivo"):
            conteos["reclamos_por_macromotivo"].append((territorio, None, None, categoria, n))
        for categoria, n in consulta("motivo,", "motivo"):
            conteos["reclamos_por_motivo"].append((territorio, None, None, categoria, n))
        if territorio == MEDELLIN:
            for codigo, nombre, categoria, n in consulta(
                f"eps_codigo, {eps_etiqueta}, macromotivo,", "eps_codigo, macromotivo"
            ):
                conteos["reclamos_eps_macromotivo"].append((territorio, codigo, nombre, categoria, n))
    con.close()
    return {"filas": total_filas, "meses": meses, "conteos": conteos}


def _procesar_semestre(ctx: Contexto, item: dict, salida) -> None:
    periodo, corte = semestre(item["anio"], item["numero"])
    carpeta = ctx.rutas.tmp / f"reclamos_{periodo}"
    shutil.rmtree(carpeta, ignore_errors=True)
    try:
        descarga = ctx.sesion.descargar(
            f"{PORTAL}/content/items/{item['id']}/data",
            carpeta / ("base.zip" if item["comprimido"] else "base.txt"),
        )
        if item["comprimido"]:
            with zipfile.ZipFile(descarga) as comprimido:
                miembro = next(m for m in comprimido.infolist() if m.filename.lower().endswith((".txt", ".csv")))
                # Se escribe con nombre fijo: no se usa la ruta que venga dentro del ZIP.
                texto = carpeta / "base.txt"
                with comprimido.open(miembro) as origen, texto.open("wb") as destino:
                    shutil.copyfileobj(origen, destino, 1 << 20)
        else:
            texto = descarga
        resultado = agregar_base(texto)
    finally:
        shutil.rmtree(carpeta, ignore_errors=True)  # no quedan registros individuales

    esperados = list(range(1, 7)) if item["numero"] == 1 else list(range(7, 13))
    if resultado["meses"] != esperados:
        ctx.avisos.append(f"Reclamos {periodo}: meses presentes {resultado['meses']}")
    url = URL_BASE + item["id"]
    for indicador, filas in resultado["conteos"].items():
        for territorio, codigo, nombre, categoria, n in filas:
            salida.agregar(
                indicador, territorio, periodo, corte, valor=n, numerador=n, eps=nombre,
                eps_codigo=codigo, categoria=categoria, url_fuente=url,
            )
    ctx.meta.setdefault("semestres", {})[periodo] = {
        "id": item["id"], "modificado": item["modificado"], "filas_origen": resultado["filas"],
    }


def extraer(ctx: Contexto) -> pl.DataFrame:
    salida = ctx.constructor(FUENTE, PAGINA_INFORMES)
    _informe(ctx, salida)

    reutilizadas = []
    for item in semestres_disponibles(ctx)[:SEMESTRES]:
        periodo, _ = semestre(item["anio"], item["numero"])
        anterior = ctx.meta_previa.get("semestres", {}).get(periodo)
        if anterior and anterior["modificado"] == item["modificado"] and ctx.previo is not None:
            filas = ctx.previo.filter(
                (pl.col("periodo") == periodo) & pl.col("indicador_id").is_in(INDICADORES_BASE)
            )
            if filas.height:
                reutilizadas.append(filas)
                ctx.meta.setdefault("semestres", {})[periodo] = anterior
                continue
        _procesar_semestre(ctx, item, salida)
    return pl.concat([salida.tabla(), *reutilizadas])
