"""Tablas de tres informes PDF del Ministerio de Salud.

Guarda cada tabla como CSV versionado en data/pdf_csv/ y valida las sumas. Las direcciones
son de la edición 2025: una edición nueva requiere actualizarlas aquí y revisar las tablas.
"""

from __future__ import annotations

import csv
import io
import re
from statistics import median

import pdfplumber
import polars as pl

from etl.common.almacen import escribir_atomico
from etl.common.contexto import Contexto
from etl.config import COLOMBIA

FUENTE = "minsalud_pdf"
BASE = "https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE"
ENCUESTA = f"{BASE}/DE/CA/informe-encuesta-satisfaccion-2025.pdf"
EVALUACION = f"{BASE}/DE/CA/sistema-evaluacion-calificacion-actores-2025.pdf"
RANKING = f"{BASE}/VS/PSA/informe-ranquin-ips-2025.pdf"
EDICION = "2025"

RESPUESTAS = ("Bueno", "Muy bueno", "Ni bueno ni malo", "Malo", "Muy malo")
RECOMIENDA = ("No recomendaría", "Sí recomendaría")
PORCENTAJE = re.compile(r"^\d{1,3}(,\d{1,2})?%$")
NACIONAL = "INDICADOR NACIONAL"
NO_ES_NOMBRE = re.compile(r"^(fuente|www|tabla|¿|afiliado|eps a la que|bueno|amigos|no recomendar)", re.I)


def _lineas(pagina) -> list[list[dict]]:
    """Palabras de la página agrupadas por renglón."""
    renglones: list[list[dict]] = []
    for palabra in sorted(pagina.extract_words(), key=lambda p: (p["top"], p["x0"])):
        if renglones and abs(palabra["top"] - renglones[-1][0]["top"]) < 3:
            renglones[-1].append(palabra)
        else:
            renglones.append([palabra])
    return [sorted(r, key=lambda p: p["x0"]) for r in renglones]


def renglones_de_tabla(paginas, titulo: str) -> list[list[dict]]:
    """Renglones desde el título de la tabla hasta su línea «Fuente», aunque cambie de página."""
    patron = re.compile(titulo, re.I)
    for numero, pagina in enumerate(paginas):
        renglones = _lineas(pagina)
        inicio = next((i for i, r in enumerate(renglones) if patron.search(" ".join(p["text"] for p in r))), None)
        if inicio is None or not any(PORCENTAJE.match(p["text"]) for r in renglones for p in r):
            continue  # el título también aparece en el índice
        salida, actuales = [], renglones[inicio + 1:]
        for siguiente in range(numero + 1, numero + 4):
            for renglon in actuales:
                if renglon[0]["text"].lower().startswith("fuente"):
                    return salida
                salida.append(renglon)
            actuales = _lineas(paginas[siguiente])
        break
    raise RuntimeError(f"No se encontró completa la tabla «{titulo}»")


def filas_porcentajes(renglones: list[list[dict]], columnas: int) -> list[tuple[str, list]]:
    """(nombre, valores por columna). La posición horizontal decide la columna de cada cifra."""
    datos: list[tuple[list[str], list[dict]]] = []
    ultimo_con_datos = False
    for renglon in renglones:
        cifras = [p for p in renglon if PORCENTAJE.match(p["text"])]
        texto = " ".join(p["text"] for p in renglon if p not in cifras).strip()
        if len(cifras) >= 2 and texto:
            datos.append(([texto], cifras))
            ultimo_con_datos = True
        elif ultimo_con_datos and not cifras and texto.isupper() and not NO_ES_NOMBRE.match(texto):
            datos[-1][0].append(texto)  # nombre partido en dos renglones
            ultimo_con_datos = False
        else:
            ultimo_con_datos = False

    completas = [c for _, c in datos if len(c) == columnas]
    if not completas:
        raise RuntimeError("No hay ninguna fila completa para ubicar las columnas")
    centros = [median((c[i]["x0"] + c[i]["x1"]) / 2 for c in completas) for i in range(columnas)]

    salida = []
    for nombre, cifras in datos:
        valores: list[float | None] = [None] * columnas
        for cifra in cifras:
            centro = (cifra["x0"] + cifra["x1"]) / 2
            i = min(range(columnas), key=lambda k: abs(centros[k] - centro))
            if valores[i] is not None:
                raise RuntimeError(f"Dos cifras en la misma columna: {' '.join(nombre)}")
            valores[i] = float(cifra["text"].rstrip("%").replace(",", "."))
        total = sum(v for v in valores if v is not None)
        if abs(total - 100) > 0.2:
            raise RuntimeError(f"La fila «{' '.join(nombre)}» suma {total:.2f} %, no 100 %")
        salida.append((" ".join(nombre), valores))
    nombres = [n for n, _ in salida]
    if len(set(nombres)) != len(nombres) or len(salida) < 15:
        raise RuntimeError(f"Tabla de EPS incompleta o repetida ({len(salida)} filas)")
    return salida


def reclamos_por_departamento(tablas: list[list[list[str | None]]]) -> list[list[str]]:
    for tabla in tablas:
        if tabla and tabla[0] and (tabla[0][0] or "").strip().upper() == "DEPARTAMENTO":
            filas = [[" ".join((c or "").split()) for c in f] for f in tabla]
            if len(filas) >= 30:
                return filas
    raise RuntimeError("No se encontró la tabla de reclamos por departamento")


def ips_por_departamento(texto: str) -> list[tuple[str, int]]:
    """Líneas «Antioquia 967 (9.32%)» seguidas de «Total 10.376»."""
    conteos: dict[str, int] = {}
    for linea in texto.splitlines():
        linea = linea.strip()
        if m := re.match(r"^(\D+?)\s+(\d[\d.]*)\s*\(\d+(\.\d+)?%\)$", linea):
            conteos[m.group(1)] = int(m.group(2).replace(".", ""))
        elif m := re.match(r"^Total\s+(\d[\d.]*)", linea):
            total = int(m.group(1).replace(".", ""))
            if "Antioquia" in conteos:
                if sum(conteos.values()) != total:
                    raise RuntimeError(f"IPS por departamento: suma {sum(conteos.values())}, total {total}")
                return sorted(conteos.items())
            conteos = {}  # era el total de otra tabla
    raise RuntimeError("No se encontró la tabla de IPS por departamento")


def _csv(ctx: Contexto, nombre: str, encabezado: list[str], filas) -> None:
    memoria = io.StringIO()
    escritor = csv.writer(memoria, lineterminator="\n")
    escritor.writerow(encabezado)
    escritor.writerows(filas)
    escribir_atomico(ctx.rutas.pdf_csv / nombre, memoria.getvalue())


def _abrir(ctx: Contexto, url: str):
    ruta = ctx.sesion.descargar(url, ctx.rutas.tmp / url.rsplit("/", 1)[-1])
    return pdfplumber.open(ruta), ruta


def extraer(ctx: Contexto) -> pl.DataFrame:
    salida = ctx.constructor(FUENTE, ENCUESTA)
    corte = f"{EDICION}-12-31"

    pdf, ruta = _abrir(ctx, ENCUESTA)
    with pdf:
        experiencia = filas_porcentajes(renglones_de_tabla(pdf.pages, r"^TABLA 14\. EXPERIENCIA GLOBAL"), 5)
        recomienda = filas_porcentajes(renglones_de_tabla(pdf.pages, r"^TABLA 16\. DISTRIBUCI"), 2)
    ruta.unlink()
    _csv(ctx, f"encuesta_satisfaccion_{EDICION}_experiencia_eps.csv",
         ["eps", *RESPUESTAS], [[n, *v] for n, v in experiencia])
    _csv(ctx, f"encuesta_satisfaccion_{EDICION}_recomendaria_eps.csv",
         ["eps", *RECOMIENDA], [[n, *v] for n, v in recomienda])
    for nombre, valores in experiencia:
        eps = None if nombre == NACIONAL else nombre
        for categoria, valor in zip(RESPUESTAS, valores, strict=True):
            if valor is not None:
                salida.agregar("encuesta_eps_experiencia_global", COLOMBIA, EDICION, corte,
                               valor=valor, eps=eps, categoria=categoria)
    for nombre, valores in recomienda:
        salida.agregar("encuesta_eps_recomendaria", COLOMBIA, EDICION, corte, valor=valores[1],
                       eps=None if nombre == NACIONAL else nombre)

    pdf, ruta = _abrir(ctx, EVALUACION)
    with pdf:
        tabla = reclamos_por_departamento(
            [t for p in pdf.pages if "TASA" in (p.extract_text() or "") for t in p.extract_tables()]
        )
    ruta.unlink()
    _csv(ctx, f"evaluacion_actores_{EDICION}_reclamos_departamento.csv", tabla[0], tabla[1:])

    pdf, ruta = _abrir(ctx, RANKING)
    with pdf:
        texto = chr(10).join(p.extract_text() or "" for p in pdf.pages)
        departamentos = ips_por_departamento(texto)
    ruta.unlink()
    _csv(ctx, f"ranking_ips_{EDICION}_ips_por_departamento.csv", ["departamento", "ips"], departamentos)
    return salida.tabla()
