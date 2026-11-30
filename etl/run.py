"""Orquestador del ETL.

    python -m etl.run                     extrae todo, transforma y publica
    python -m etl.run --solo dane_eevv    solo esas fuentes (y publica con el resto en caché)
    python -m etl.run --sin-extraer       publica a partir de la caché
    python -m etl.run --estricto          termina con error si alguna fuente falla

Si una fuente falla se conserva su último dato válido y se anota el intento.
"""

from __future__ import annotations

import argparse
import os
import shutil
import sys
import time
import traceback
from types import ModuleType

from etl import (
    extract_adres,
    extract_dane,
    extract_gis,
    extract_gobant,
    extract_medata,
    extract_minsalud,
    extract_poblacion,
    extract_reps,
    extract_sispro,
    extract_supersalud,
    load,
    transform,
)
from etl.common import esquema, supresion
from etl.common.almacen import Almacen
from etl.common.catalogo import Catalogo
from etl.common.contexto import Contexto
from etl.common.http import Sesion
from etl.config import FRACCION_MINIMA_FILAS, Rutas

EXTRACTORES: tuple[ModuleType, ...] = (
    extract_sispro, extract_supersalud, extract_adres, extract_reps, extract_dane,
    extract_poblacion, extract_gobant, extract_gis, extract_medata, extract_minsalud,
)


def ejecutar_fuente(extractor, almacen: Almacen, catalogo: Catalogo, sesion: Sesion) -> bool:
    """Extrae, valida, suprime y guarda una fuente. Ante cualquier fallo, deja la caché igual."""
    fuente = extractor.FUENTE
    previo = almacen.leer(fuente)
    if previo is not None and previo.columns != list(esquema.COLUMNAS):
        previo = None  # el esquema cambió: la caché anterior ya no sirve de referencia
    contexto = Contexto(
        rutas=almacen.rutas, catalogo=catalogo, sesion=sesion, previo=previo,
        meta_previa=almacen.estado()["fuentes"].get(fuente, {}).get("meta", {}) if previo is not None else {},
    )
    try:
        tabla = esquema.validar(extractor.extraer(contexto))
        if not tabla.height:
            raise RuntimeError("La extracción no devolvió filas")
        if previo is not None and tabla.height < previo.height * FRACCION_MINIMA_FILAS:
            raise RuntimeError(
                f"Llegaron {tabla.height} filas frente a {previo.height}: parece una descarga incompleta"
            )
        tabla = esquema.validar(supresion.aplicar(tabla, catalogo))
        almacen.guardar(fuente, tabla)
        almacen.registrar_exito(fuente, tabla, contexto.meta, contexto.avisos)
        return True
    except Exception as error:  # una fuente caída no debe romper el sitio
        traceback.print_exc()
        almacen.registrar_error(fuente, f"{type(error).__name__}: {error}")
        return False


def reforzar_cache(almacen: Almacen, catalogo: Catalogo, fuentes: list[str]) -> None:
    """Vuelve a aplicar la supresión a la caché: así un cambio de reglas alcanza datos ya guardados.

    También reescribe los archivos anteriores a una columna nueva del esquema.
    """
    for fuente in fuentes:
        guardada = almacen.leer(fuente)
        if guardada is None or guardada.columns != list(esquema.COLUMNAS):
            continue
        reforzada = supresion.aplicar(guardada, catalogo)
        if not reforzada.equals(guardada) or almacen.desactualizada(fuente):
            almacen.guardar(fuente, reforzada)


def _anunciar(resumen: list[str], advertencias: list[str]) -> None:
    for advertencia in advertencias:
        prefijo = "::warning::" if os.environ.get("GITHUB_ACTIONS") else "AVISO: "
        print(prefijo + " ".join(advertencia.split()))
    ruta = os.environ.get("GITHUB_STEP_SUMMARY")
    if ruta:
        with open(ruta, "a", encoding="utf-8") as archivo:
            archivo.write("## ETL\n\n" + "\n".join(f"- {linea}" for linea in resumen + advertencias) + "\n")


def main(argumentos: list[str] | None = None, rutas: Rutas | None = None,
         extractores: tuple = EXTRACTORES) -> int:
    nombres = [e.FUENTE for e in extractores]
    analizador = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    analizador.add_argument("--solo", nargs="+", choices=nombres, metavar="FUENTE", help=", ".join(nombres))
    analizador.add_argument("--sin-extraer", action="store_true")
    analizador.add_argument("--estricto", action="store_true")
    opciones = analizador.parse_args(argumentos)

    rutas = rutas or Rutas()
    catalogo = Catalogo.cargar(rutas.catalogo)
    almacen = Almacen(rutas)
    sesion = Sesion()
    resumen, advertencias, fallidas = [], [], []

    if not opciones.sin_extraer:
        for extractor in extractores:
            if opciones.solo and extractor.FUENTE not in opciones.solo:
                continue
            inicio = time.monotonic()
            print(f"→ {extractor.FUENTE}", flush=True)
            correcto = ejecutar_fuente(extractor, almacen, catalogo, sesion)
            estado = almacen.estado()["fuentes"][extractor.FUENTE]
            segundos = time.monotonic() - inicio
            if correcto:
                resumen.append(f"{extractor.FUENTE}: {estado['filas']} filas, corte {estado['fecha_corte_max']} ({segundos:.0f} s)")
                advertencias += [f"{extractor.FUENTE}: {a}" for a in estado["avisos"]]
            else:
                fallidas.append(extractor.FUENTE)
                ultimo = estado.get("ultimo_exito") or "nunca"
                advertencias.append(f"{extractor.FUENTE} falló (último éxito: {ultimo}). {estado['mensaje']}")
            print("  " + (resumen[-1] if correcto else advertencias[-1]), flush=True)
        shutil.rmtree(rutas.tmp, ignore_errors=True)

    reforzar_cache(almacen, catalogo, nombres)
    tabla = transform.transformar(almacen, catalogo, nombres)
    advertencias_publicacion = load.publicar(tabla, rutas)
    advertencias += advertencias_publicacion
    resumen.append(f"Publicadas {tabla.height} filas de {tabla['indicador_id'].n_unique()} indicadores en {rutas.publico}")
    print(resumen[-1])
    _anunciar(resumen, advertencias)
    return 1 if opciones.estricto and fallidas else 0


if __name__ == "__main__":
    for flujo in (sys.stdout, sys.stderr):
        flujo.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
