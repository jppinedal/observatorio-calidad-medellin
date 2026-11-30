"""Exclusión de reportes imposibles (numerador mayor que el denominador), sin usar la red."""

import polars as pl
import pytest

from etl.common import esquema
from etl.common.almacen import Almacen
from etl.common.catalogo import Catalogo
from etl.common.contexto import Contexto
from etl.config import MEDELLIN, Rutas
from etl.extract_sispro import (
    IMPOSIBLE,
    descontar,
    detalle_ips,
    es_imposible,
    reportes_imposibles,
    totales,
)


class InformeFalso:
    """Responde como Power BI a partir de las filas crudas de cada prestador."""

    def __init__(self, filas, crudas=()):
        self.filas, self.crudas = list(filas), list(crudas)
        self.consultas = []

    def consultar(self, grupos, agregados=(), filtros=()):
        self.consultas.append(list(filtros))
        if IMPOSIBLE in filtros:  # las filas que, una a una, son imposibles
            return [{"Periodo": "202603", "CodIPS": c} for c, n, d in self.crudas if n > d]
        if list(grupos) == ["Periodo", "CodIPS"]:  # suma por prestador
            sumas: dict[str, list[int]] = {}
            for codigo, num, den in self.crudas:
                suma = sumas.setdefault(codigo, [0, 0])
                suma[0] += num
                suma[1] += den
            return [
                {"Periodo": "202603", "CodIPS": c, "suma_Numerador": n, "suma_Denominador": d}
                for c, (n, d) in sumas.items()
            ]
        if list(grupos) == ["Periodo"]:  # periodos disponibles para el detalle
            return [{"Periodo": f["Periodo"]} for f in self.filas]
        return self.filas


def contexto(excluye=True) -> Contexto:
    ficha = {"id": "caidas", "dimension": "seguridad_efectividad", "unidad": "por 1.000",
             "tipo_supresion": "proporcion", "excluye_imposibles": excluye}
    return Contexto(rutas=Rutas(), catalogo=Catalogo({"indicadores": [ficha]}), sesion=None)


def total(num, den, prestadores):
    return {"Periodo": "202603", "Factor": 1000, "suma_Numerador": num, "suma_Denominador": den,
            "distintos_CodIPS": prestadores}


def fuera(num, den, cuantos):
    return {"numerador": num, "denominador": den, "reportes": cuantos}


@pytest.mark.parametrize(
    "numerador, denominador, esperado",
    [(5, 3, True), (3, 3, False), (0, 0, False), (2, 0, True), (2, None, True), (None, 3, False)],
)
def test_que_es_un_reporte_imposible(numerador, denominador, esperado):
    assert es_imposible(numerador, denominador) is esperado


def test_descontar():
    assert descontar(total(150, 1000, 10), None) == (150, 1000, 0)
    assert descontar(total(150, 1000, 10), fuera(100, 5, 2)) == (50, 995, 2)
    with pytest.raises(ValueError):
        descontar(total(150, 1000, 10), fuera(151, 0, 1))


def test_la_regla_se_aplica_a_la_suma_del_prestador():
    informe = InformeFalso([], [
        ("a", 5, 0), ("a", 0, 100),       # numerador y denominador en filas distintas: válido
        ("b", 700, 0), ("b", 700, 3),     # imposible aun sumado
        ("c", 40, 2),
        ("d", 1, 50),
    ])
    assert reportes_imposibles(informe, []) == {"202603": fuera(1440, 5, 2)}


def test_filas_sin_prestador_detienen_la_extraccion():
    with pytest.raises(ValueError, match="sin código"):
        reportes_imposibles(InformeFalso([], [(None, 5, 0)]), [])


def test_el_total_no_incluye_los_imposibles():
    ctx = contexto()
    salida = ctx.constructor("sispro_res256", "https://ejemplo.test")
    crudas = [("a", 700, 0), ("b", 700, 0), ("c", 100, 100_000)]
    informe = InformeFalso([total(1500, 100_000, 400)], crudas)
    assert totales(ctx, informe, salida, "caidas", MEDELLIN, [], True) == 1
    fila = salida.tabla().to_dicts()[0]
    assert (fila["numerador"], fila["denominador"], fila["valor"]) == (100, 100_000, 1.0)
    assert (fila["n_reportantes"], fila["n_excluidos"]) == (398, 2)


def test_sin_imposibles_se_anota_cero():
    ctx = contexto()
    salida = ctx.constructor("sispro_res256", "https://ejemplo.test")
    totales(ctx, InformeFalso([total(10, 100, 4)]), salida, "caidas", MEDELLIN, [], True)
    assert salida.filas[0]["n_excluidos"] == 0 and salida.filas[0]["numerador"] == 10


def test_un_indicador_sin_la_regla_no_se_toca():
    ctx = contexto(excluye=False)
    salida = ctx.constructor("sispro_res256", "https://ejemplo.test")
    informe = InformeFalso([total(1500, 100, 4)], [("a", 1400, 0)])
    totales(ctx, informe, salida, "caidas", MEDELLIN, [], True)
    assert salida.filas[0]["numerador"] == 1500 and salida.filas[0]["n_excluidos"] is None
    assert all(IMPOSIBLE not in filtros for filtros in informe.consultas)


def test_en_el_detalle_el_excluido_queda_sin_cifras():
    ctx = contexto()
    salida = ctx.constructor("sispro_res256", "https://ejemplo.test")
    base = {"Periodo": "202603", "Factor": 1000, "IPS": "Institución de ejemplo"}
    informe = InformeFalso([
        {**base, "CodIPS": "050010000101", "suma_Numerador": 5, "suma_Denominador": 1000},
        {**base, "CodIPS": "050010000201", "suma_Numerador": 40, "suma_Denominador": 0},
        {**base, "CodIPS": "050010000301", "suma_Numerador": 0, "suma_Denominador": 0},
    ])
    detalle_ips(ctx, informe, salida, 1, "caidas", {"0500100001", "0500100002", "0500100003"})
    filas = {f["ips_codigo_habilitacion"]: f for f in salida.tabla().to_dicts()}
    assert set(filas) == {"050010000101", "050010000201"}  # sin casos ni denominador no hay dato
    assert filas["050010000101"]["valor"] == 5 and filas["050010000101"]["n_excluidos"] == 0
    excluida = filas["050010000201"]
    assert excluida["n_excluidos"] == 1 and not excluida["suprimido"]
    assert (excluida["valor"], excluida["numerador"], excluida["denominador"]) == (None, None, None)


def test_la_cache_anterior_a_una_columna_nueva_se_sigue_leyendo(tmp_path):
    almacen = Almacen(Rutas(raiz=tmp_path))
    ctx = contexto()
    salida = ctx.constructor("sispro_res256", "https://ejemplo.test")
    totales(ctx, InformeFalso([total(10, 100, 4)]), salida, "caidas", MEDELLIN, [], True)
    almacen.guardar("sispro_res256", salida.tabla().drop("n_excluidos"))
    assert almacen.desactualizada("sispro_res256")
    leida = almacen.leer("sispro_res256")
    assert leida.columns == list(esquema.COLUMNAS)
    assert leida["n_excluidos"].to_list() == [None] and leida["n_excluidos"].dtype == pl.Int64
    almacen.guardar("sispro_res256", leida)
    assert not almacen.desactualizada("sispro_res256")
