"""DANE, Estadísticas Vitales: cuadros públicos de defunciones no fetales.

De cada año toma la publicación definitiva; si aún no existe, la preliminar más reciente.
Lee el cuadro de causas agrupadas 6/67 por municipio de residencia y, en las cifras
definitivas, el de sitio de la defunción por departamento de ocurrencia.
Los microdatos no se usan: su descarga exige reCAPTCHA.
"""

from __future__ import annotations

import re
import urllib.parse
from datetime import date, datetime, timezone
from pathlib import Path

import fastexcel
import polars as pl

from etl.common.contexto import Contexto
from etl.common.periodos import MESES, fin_de_mes
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN

FUENTE = "dane_eevv"
SITIO = "https://www.dane.gov.co"
PAGINA_ANUAL = (
    SITIO + "/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones/"
    "defunciones-no-fetales/defunciones-no-fetales-{anio}"
)
ANIOS_ATRAS = 2  # los libros definitivos de 2019 a 2023 están protegidos y no se abren
GRUPOS = {
    "0": "Signos, síntomas y afecciones mal definidas",
    "1": "Enfermedades transmisibles",
    "2": "Neoplasias (tumores)",
    "3": "Enfermedades del sistema circulatorio",
    "4": "Afecciones originadas en el período perinatal",
    "5": "Causas externas",
    "6": "Todas las demás enfermedades",
}
BLOQUES = {
    COLOMBIA: re.compile(r"^Total Nacional", re.I),
    ANTIOQUIA: re.compile(r"^05\s+Antioquia", re.I),
    MEDELLIN: re.compile(r"^05001\s+Medell[ií]n", re.I),
}


def elegir_archivo(enlaces: list[str], anio: int) -> tuple[str, bool] | None:
    """(enlace, es_preliminar) del cuadro anual definitivo o del preliminar más reciente."""
    def fecha_publicacion(enlace: str) -> date:
        m = re.search(r"/(\d{1,2})-([a-z]{3,10})-(\d{4})/", enlace, re.I)
        if not m:
            return date.min
        nombre = m.group(2).lower()
        mes = next((n for texto, n in MESES.items() if texto.startswith(nombre[:3])), 1)
        return date(int(m.group(3)), mes, int(m.group(1)))

    definitivos, preliminares = [], []
    for enlace in enlaces:
        archivo = enlace.rsplit("/", 1)[-1]
        if "DefuncionesNoFetales" not in archivo and "defunciones-no-fetales" not in archivo.lower():
            continue
        if re.search(rf"(CuadroUnificado|CuadroDefinitivo)-{anio}\.xlsx?$", archivo, re.I):
            definitivos.append(enlace)
        elif re.search(rf"(AnoCorrido|AnoAcumulado|A[nñ]oAcumulado|CuadroAcumulado)-{anio}(pr)?\.xlsx?$",
                       archivo, re.I) or re.search(rf"-{anio}pr\.xlsx?$", archivo, re.I):
            preliminares.append(enlace)
    if definitivos:
        return max(definitivos, key=fecha_publicacion), False
    if preliminares:
        return max(preliminares, key=fecha_publicacion), True
    return None


def _filas(libro, nombre: str, maximo: int | None = None) -> list[list[str]]:
    opciones = {"header_row": None, "dtypes": "string"}
    if maximo:
        opciones["n_rows"] = maximo
    tabla = libro.load_sheet(nombre, **opciones).to_polars()
    return [["" if v is None else " ".join(str(v).split()) for v in fila] for fila in tabla.iter_rows()]


def buscar_hoja(ruta: Path, *palabras: str) -> list[list[str]] | None:
    """Filas de la primera hoja cuyo título contiene todas las palabras."""
    libro = fastexcel.read_excel(ruta)
    for nombre in libro.sheet_names:
        if re.search(r"[íi]ndice|portada", nombre, re.I):
            continue
        titulo = " ".join(c for f in _filas(libro, nombre, 14) for c in f).lower()
        if all(p in titulo for p in palabras):
            return _filas(libro, nombre)
    return None


def corte_preliminar(ruta: Path, anio: int) -> str:
    """Último día cubierto, según el texto «entre el 1 de enero y el 31 de julio de 2026»."""
    libro = fastexcel.read_excel(ruta)
    for nombre in libro.sheet_names[:3]:
        texto = " ".join(c for f in _filas(libro, nombre, 14) for c in f).lower()
        m = re.search(rf"y el (\d{{1,2}}) de ([a-zé]+) de {anio}", texto)
        if m and m.group(2) in MESES:
            return fin_de_mes(anio, MESES[m.group(2)])
        if re.search(rf"a[ñn]o acumulado {anio}", texto):
            return f"{anio}-12-31"
    raise RuntimeError(f"No se pudo leer la fecha de corte de las cifras preliminares de {anio}")


def _entero(texto: str) -> int:
    if texto in ("", "-"):
        return 0
    return int(float(texto))


def leer_causas(filas: list[list[str]]) -> dict[str, dict]:
    """territorio -> {"total": n, "grupos": {dígito: n}} del cuadro de causas 6/67.

    Cada bloque empieza en una fila «Total» que lleva el nombre del territorio y sigue con una
    fila por causa. Los códigos de las primeras columnas no son fiables en todos los bloques,
    así que el bloque se reconoce por el nombre.
    """
    resultado: dict[str, dict] = {}
    actual = None
    for fila in filas:
        # La etiqueta es la causa o «Total» que va justo antes de las cifras. Las filas de
        # encabezado y los nombres de bloque («Total Nacional») no van seguidos de un número.
        candidatas = [
            (i, cifra)
            for i, c in enumerate(fila[:7])
            if re.match(r"^(\d{3}\s+\D|total)", c, re.I)
            and re.match(r"^(\d+(\.0)?|-)$", cifra := next((x for x in fila[i + 1:] if x != ""), ""))
        ]
        if not candidatas:
            continue
        indice, cifra = candidatas[-1]
        etiqueta, total = fila[indice], _entero(cifra)
        if etiqueta.lower().startswith("total"):
            nombres = fila[:indice]
            actual = next(
                (t for t, patron in BLOQUES.items() if any(patron.match(c) for c in nombres)), None
            )
            if actual:
                resultado[actual] = {"total": total, "grupos": dict.fromkeys(GRUPOS, 0)}
        elif actual:
            resultado[actual]["grupos"][etiqueta[0]] += total
    faltan = [t for t in BLOQUES if t not in resultado]
    if faltan:
        raise RuntimeError(f"El cuadro de causas no trae los territorios: {faltan}")
    for territorio, datos in resultado.items():
        suma = sum(datos["grupos"].values())
        if suma != datos["total"] or not suma:
            raise RuntimeError(
                f"Causas de {territorio}: la suma de grupos ({suma}) no es el total ({datos['total']})"
            )
    return resultado


def leer_sitio(filas: list[list[str]]) -> dict[str, tuple[int, int]]:
    """territorio -> (defunciones en institución de salud, total) para Antioquia y el país."""
    resultado = {}
    for fila in filas:
        marcas = [i for i, c in enumerate(fila[:5]) if c.upper() == "TOTAL"]
        if not marcas:
            continue
        nombres = fila[: marcas[0]]
        for territorio in (COLOMBIA, ANTIOQUIA):
            if territorio not in resultado and any(BLOQUES[territorio].match(c) for c in nombres):
                cifras = [_entero(c) for c in fila[marcas[0] + 1:] if c != ""]
                total, sitios = cifras[0], cifras[1:8]
                if len(sitios) != 7 or sum(sitios) != total:
                    raise RuntimeError(f"Cuadro de sitio de defunción: columnas inesperadas ({territorio})")
                resultado[territorio] = (sitios[0] + sitios[1], total)
    if len(resultado) != 2:
        raise RuntimeError("El cuadro de sitio de defunción no trae Antioquia y el total nacional")
    return resultado


def _procesar_anio(ctx: Contexto, salida, anio: int, url: str, preliminar: bool) -> None:
    extension = url.rsplit(".", 1)[-1]
    ruta = ctx.sesion.descargar(url, ctx.rutas.tmp / f"dane_{anio}.{extension}")
    try:
        corte = corte_preliminar(ruta, anio) if preliminar else f"{anio}-12-31"
        causas = buscar_hoja(ruta, "6/67", "municipio de residencia")
        if causas is None:
            raise RuntimeError(f"No se encontró el cuadro de causas 6/67 por municipio en {anio}")
        for territorio, datos in leer_causas(causas).items():
            comunes = {"es_preliminar": preliminar, "url_fuente": url}
            salida.agregar("mortalidad_general_defunciones", territorio, str(anio), corte,
                           valor=datos["total"], numerador=datos["total"], **comunes)
            for digito, n in datos["grupos"].items():
                salida.agregar("mortalidad_gran_causa_defunciones", territorio, str(anio), corte,
                               valor=n, numerador=n, categoria=GRUPOS[digito], **comunes)
        if not preliminar:
            sitio = buscar_hoja(ruta, "sitio donde ocurri", "departamento de ocurrencia", "seguridad social")
            if sitio is None:
                ctx.avisos.append(f"DANE {anio}: sin cuadro de sitio de la defunción")
                return
            for territorio, (institucion, total) in leer_sitio(sitio).items():
                salida.agregar(
                    "defunciones_en_institucion_pct", territorio, str(anio), corte,
                    valor=institucion / total * 100, numerador=institucion, denominador=total,
                    url_fuente=url,
                )
    finally:
        ruta.unlink(missing_ok=True)


def extraer(ctx: Contexto) -> pl.DataFrame:
    actual = datetime.now(timezone.utc).year
    portada = PAGINA_ANUAL.format(anio=actual)
    tablas, procesados, errores = [], 0, []
    for anio in range(actual - ANIOS_ATRAS, actual + 1):
        salida = ctx.constructor(FUENTE, portada)
        try:
            pagina = ctx.sesion.texto(PAGINA_ANUAL.format(anio=anio))
            enlaces = [
                urllib.parse.urljoin(SITIO, e)
                for e in re.findall(r'href=["\']([^"\']+\.xlsx?)["\']', pagina, re.I)
            ]
            elegido = elegir_archivo(enlaces, anio)
            if not elegido:
                raise RuntimeError("no hay cuadro anual publicado")
            _procesar_anio(ctx, salida, anio, *elegido)
        except Exception as error:  # un año con problemas no arrastra a los demás
            errores.append(f"DANE {anio}: {error}")
            if ctx.previo is not None:  # se conserva el último dato válido de ese año
                anterior = ctx.previo.filter(pl.col("periodo") == str(anio))
                if anterior.height:
                    tablas.append(anterior)
            continue
        ctx.meta[str(anio)] = elegido[0]
        tablas.append(salida.tabla())
        procesados += 1
    if not procesados:
        raise RuntimeError("; ".join(errores))
    ctx.avisos.extend(errores)
    if ctx.previo is not None:  # los años que ya no se vuelven a leer se quedan como estaban
        tablas.append(ctx.previo.filter(pl.col("periodo").cast(pl.Int32) < actual - ANIOS_ATRAS))
    return pl.concat(tablas)
