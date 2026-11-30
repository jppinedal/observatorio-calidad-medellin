"""Directorio de instituciones, privacidad del detalle por IPS y descarga en CSV."""

import io
import zipfile

import pandera.errors
import polars as pl
import pytest

from etl.common import directorio
from etl.common.reps import CLASES
from etl.extract_reps import capacidad_por_sede, instituciones
from etl.extract_sispro import es_institucion
from etl.load import como_csv, comprimir

CORTE = "Fecha corte REPS: Mar 12 2026  3:11PM"


def sede(codigo="050010000101", **extra):
    return {"codigohabilitacionsede": codigo, "codigoprestador": codigo[:10], "nombreprestador": "CLINICA  EJEMPLO",
            "claseprestador": CLASES["ips"], "ese": "NO", "fecha_corte_reps": CORTE, **extra}


def test_solo_las_instituciones_confirmadas_tienen_detalle():
    confirmadas = {"0500100001"}
    assert es_institucion("050010000102", confirmadas)  # otra sede del mismo prestador
    assert not es_institucion("050019999901", confirmadas)


def test_directorio_limpia_y_cumple_el_esquema():
    tabla = instituciones([sede(ese="SI")])
    fila = directorio.INSTITUCIONES.validate(tabla).to_dicts()[0]
    assert fila["nombre_prestador"] == "CLINICA EJEMPLO" == fila["nombre_sede"]
    assert fila["es_ese"] and fila["fecha_corte"] == "2026-03-12" and fila["direccion"] is None


def test_directorio_rechaza_columnas_de_contacto():
    tabla = instituciones([sede()]).with_columns(correo=pl.lit("a@ejemplo.test"))
    with pytest.raises((pandera.errors.SchemaError, pandera.errors.SchemaErrors)):
        directorio.INSTITUCIONES.validate(tabla, lazy=True)


def test_capacidad_suma_por_sede_y_descarta_las_ajenas():
    fila = {"c_digo_prestador": "500100001", "n_mero_sede": "01", "nom_grupo_capacidad": "CAMAS",
            "nom_descripcion_capacidad": "Adultos", "num_cantidad_capacidad_instalada": "3",
            "fecha_corte": "Fecha corte REPS: Nov  5 2022  1:37PM"}
    tabla = capacidad_por_sede([fila, fila, {**fila, "n_mero_sede": "09"}], {"050010000101"})
    assert tabla.to_dicts() == [{"codigo_habilitacion": "050010000101", "grupo": "CAMAS",
                                 "descripcion": "Adultos", "cantidad": 6, "fecha_corte": "2022-11-05"}]


def test_csv_neutraliza_formulas_y_conserva_numeros():
    texto = como_csv(pl.DataFrame({"nombre": ["=1+1", "Clínica", None], "valor": [-2.0, 1.5, None]})).decode("utf-8-sig")
    assert texto.splitlines() == ["nombre,valor", "'=1+1,-2.0", "Clínica,1.5", ","]


def test_el_zip_es_reproducible():
    contenidos = {"b.csv": b"2", "a.csv": b"1"}
    assert comprimir(contenidos) == comprimir(dict(reversed(contenidos.items())))
    assert zipfile.ZipFile(io.BytesIO(comprimir(contenidos))).namelist() == ["a.csv", "b.csv"]
