"""El ETL conserva el último dato válido cuando una fuente falla."""

import json
from types import SimpleNamespace

import pytest

from etl import run
from etl.common.almacen import Almacen
from etl.config import Rutas


@pytest.fixture
def rutas(tmp_path, catalogo) -> Rutas:
    rutas = Rutas(tmp_path)
    rutas.catalogo.parent.mkdir(parents=True)
    rutas.catalogo.write_text(json.dumps(catalogo.contenido), encoding="utf-8")
    return rutas


def fuente(comportamiento):
    return SimpleNamespace(FUENTE="prueba", extraer=comportamiento)


def con_filas(n):
    def extraer(ctx):
        salida = ctx.constructor("prueba", "https://ejemplo.test")
        for i in range(n):
            salida.agregar("conteo", "05001", str(2000 + i), f"{2000 + i}-12-31", valor=10, numerador=10)
        return salida.tabla()

    return extraer


def correr(rutas, comportamiento, *argumentos):
    return run.main(list(argumentos), rutas=rutas, extractores=(fuente(comportamiento),))


def caida(ctx):
    raise ConnectionError("el servidor no responde")


def test_fallo_conserva_el_dato_y_anota_el_intento(rutas):
    assert correr(rutas, con_filas(4)) == 0
    antes = Almacen(rutas).estado()["fuentes"]["prueba"]
    assert correr(rutas, caida) == 0  # el sitio no se rompe
    despues = Almacen(rutas).estado()["fuentes"]["prueba"]
    assert Almacen(rutas).leer("prueba").height == 4
    assert despues["estado"] == "error" and "no responde" in despues["mensaje"]
    assert despues["ultimo_exito"] == antes["ultimo_exito"]
    publicado = json.loads((rutas.publico / "series" / "percepcion_experiencia.json").read_text("utf-8"))
    assert len(publicado["filas"]) == 4


def test_modo_estricto_avisa_del_fallo(rutas):
    correr(rutas, con_filas(4))
    assert correr(rutas, caida, "--estricto") == 1


def test_descarga_incompleta_se_rechaza(rutas):
    correr(rutas, con_filas(10))
    correr(rutas, con_filas(3))
    assert Almacen(rutas).leer("prueba").height == 10
    assert "incompleta" in Almacen(rutas).estado()["fuentes"]["prueba"]["mensaje"]


def test_extraccion_vacia_se_rechaza(rutas):
    correr(rutas, con_filas(2))
    correr(rutas, con_filas(0))
    assert Almacen(rutas).leer("prueba").height == 2


def test_columna_inesperada_se_rechaza(rutas):
    correr(rutas, con_filas(2))

    def con_dato_personal(ctx):
        import polars as pl

        return con_filas(2)(ctx).with_columns(documento=pl.lit("123"))

    correr(rutas, con_dato_personal)
    assert "documento" not in Almacen(rutas).leer("prueba").columns
    assert Almacen(rutas).estado()["fuentes"]["prueba"]["estado"] == "error"


def test_un_cambio_de_reglas_alcanza_la_cache(rutas, catalogo):
    correr(rutas, con_filas(2))
    almacen = Almacen(rutas)
    expuesta = almacen.leer("prueba").with_columns(valor=2.0, numerador=2.0)
    almacen.guardar("prueba", expuesta)  # como si se hubiera guardado con una regla más laxa
    correr(rutas, caida, "--sin-extraer")
    guardada = almacen.leer("prueba")
    assert guardada["suprimido"].all() and guardada["valor"].null_count() == 2


def test_sin_ningun_dato_falla(rutas):
    with pytest.raises(RuntimeError):
        correr(rutas, caida)
