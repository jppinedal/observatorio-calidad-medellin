"""Lectura de los formatos de cada fuente, con ejemplos inventados mínimos."""

from datetime import datetime, timezone

import polars as pl
import pytest

from etl import extract_dane
from etl.common.catalogo import Catalogo
from etl.common.contexto import Contexto
from etl.common.periodos import corte_reps, periodo_sispro
from etl.common.powerbi import decodificar
from etl.config import MEDELLIN, Rutas
from etl.extract_dane import elegir_archivo, leer_causas, leer_sitio
from etl.extract_minsalud import filas_porcentajes, ips_por_departamento
from etl.extract_sispro import enlaces, serie
from etl.extract_supersalud import informe_mas_reciente


@pytest.mark.parametrize(
    "crudo, esperado",
    [
        ("202603", ("2026-03", "2026-03-31")),
        (20260930, ("2026-09", "2026-09-30")),
        ("2025-06", ("2025-06", "2025-06-30")),
        ("2016-1", ("2016-S1", "2016-06-30")),
        ("2024", ("2024", "2024-12-31")),
    ],
)
def test_periodos_de_sispro(crudo, esperado):
    assert periodo_sispro(crudo) == esperado


def test_periodo_desconocido_falla():
    with pytest.raises(ValueError):
        periodo_sispro("trimestre 3")


def test_dos_codigos_para_el_mismo_corte_fallan():
    with pytest.raises(ValueError):
        serie([{"Periodo": "202512"}, {"Periodo": "2025-2"}])


def test_corte_del_reps():
    assert corte_reps("Fecha corte REPS: Mar 12 2026  3:11PM") == "2026-03-12"


def test_decodifica_repetidos_nulos_y_diccionarios():
    ds = {
        "ValueDicts": {"D0": ["Medellín", "Antioquia"]},
        "PH": [{"DM0": [
            {"S": [{"N": "G0", "DN": "D0"}, {"N": "M0"}, {"N": "M1"}], "C": [0, 10, 20]},
            {"C": [30], "R": 1, "Ø": 4},
            {"C": [1, 40, 50]},
        ]}],
    }
    assert list(decodificar(ds)) == [
        ["Medellín", 10, 20], ["Medellín", 30, None], ["Antioquia", 40, 50],
    ]


def test_enlaces_de_sispro():
    pagina = (
        '<select id="MainContent_cmbReportes4"><option value="">--</option>'
        '<option value="https://app.powerbi.com/view?r=abc&amp;x=1">1. IPS</option></select>'
    )
    assert enlaces(pagina) == {("Seguridad", "IPS"): "https://app.powerbi.com/view?r=abc&x=1"}


def test_informe_mensual_mas_reciente():
    pagina = "".join(
        f'<a href="https://docs.ejemplo.test/RQ-PQRD y solicitudes de información {m}.xlsx">x</a>'
        for m in ("julio 2026", "Agosto 2026", "Diciembre 2025")
    )
    url, anio, mes = informe_mas_reciente(pagina)
    assert (anio, mes) == (2026, 8) and "Agosto%202026" in url


def test_dane_prefiere_la_cifra_definitiva():
    base = "https://x/files/operaciones/EEVV"
    provisional = f"{base}/2026/20-mar-2026/anex-EEVV-DefuncionesNoFetalesCuadroAnoAcumulado-2025pr.xlsx"
    definitivo = f"{base}/2026/24-sep-2026/anex-EEVV-DefuncionesNoFetalesCuadroUnificado-2025.xlsx"
    assert elegir_archivo([provisional, definitivo], 2025) == (definitivo, False)
    assert elegir_archivo([provisional], 2025) == (provisional, True)
    assert elegir_archivo([definitivo], 2026) is None


def _bloque(codigos, nombre, etiqueta_total, valores):
    filas = [[*codigos, nombre, "", etiqueta_total, str(sum(valores))]]
    filas += [[*codigos, "", "", f"{d}01 Causa {d}", str(v)]
              for d, v in zip("0123456", valores, strict=True)]
    return filas


def test_dane_lee_los_bloques_por_nombre():
    valores = [1, 2, 3, 4, 5, 6, 7]
    filas = [["", "", "Departamento y municipio", "", "", "Total", "Total"]]
    filas += _bloque(["03", "03000"], "Total Nacional", "TOTAL", valores)
    filas += [["05", "05000", "05 Antioquia", "Total Dpto", "TOTAL", "28"]]
    filas += _bloque(["05", "05000"], "", "TOTAL", valores)[1:]
    filas += [["05", "05001", "", "05001 Medellín", "TOTAL MUN", "28"]]
    filas += _bloque(["05", "05001"], "", "TOTAL", valores)[1:]
    resultado = leer_causas(filas)
    assert {t: r["total"] for t, r in resultado.items()} == {"00": 28, "05": 28, "05001": 28}
    assert resultado["05001"]["grupos"]["6"] == 7


def test_dane_rechaza_grupos_que_no_suman():
    filas = _bloque(["03", "03000"], "Total Nacional", "Total", [1] * 7)
    filas += _bloque(["05", "03000"], "05 Antioquia", "Total", [1] * 7)
    filas += _bloque(["05", "05001"], "05001 Medellín", "Total", [1] * 7)
    filas[0][-1] = "99"
    with pytest.raises(RuntimeError):
        leer_causas(filas)


def test_dane_sitio_de_la_defuncion():
    filas = [
        ["03", "Total Nacional", "TOTAL", "10", "5", "1", "4", "0", "0", "0", "0"],
        ["05", "05 Antioquia", "TOTAL", "8", "3", "1", "4", "0", "0", "0", "0"],
    ]
    assert leer_sitio(filas) == {"00": (6, 10), "05": (4, 8)}


def _renglon(top, nombre, *cifras):
    palabras = [{"text": nombre, "x0": 0, "x1": 100, "top": top}]
    palabras += [{"text": t, "x0": x, "x1": x + 20, "top": top} for t, x in cifras]
    return palabras


def test_la_posicion_decide_la_columna_vacia():
    renglones = [
        _renglon(i, f"EPS {chr(65 + i)}", ("60,0%", 200), ("30,0%", 300), ("10,0%", 400))
        for i in range(15)
    ]
    renglones.append(_renglon(20, "EPS CORTA", ("70,0%", 200), ("30,0%", 400)))
    assert filas_porcentajes(renglones, 3)[-1] == ("EPS CORTA", [70.0, None, 30.0])


def test_fila_que_no_suma_100_falla():
    renglones = [_renglon(i, f"EPS {chr(65 + i)}", ("60,0%", 200), ("30,0%", 300)) for i in range(16)]
    with pytest.raises(RuntimeError):
        filas_porcentajes(renglones, 2)


def test_ips_por_departamento_valida_la_suma():
    texto = chr(10).join(["Antioquia 3 (75.0%)", "Vaupés 1 (25.0%)", "Total 4"])
    assert ips_por_departamento(texto) == [("Antioquia", 3), ("Vaupés", 1)]
    with pytest.raises(RuntimeError):
        ips_por_departamento(texto.replace("Total 4", "Total 9"))


def test_dane_conserva_los_anios_que_ya_no_relee(monkeypatch):
    actual = datetime.now(timezone.utc).year
    catalogo = Catalogo.cargar(Rutas().catalogo)

    class Sesion:
        def texto(self, url):
            return '<a href="/cuadro.xlsx">cuadro</a>'

    ctx = Contexto(rutas=Rutas(), catalogo=catalogo, sesion=Sesion())

    def fila(anio, valor):
        salida = ctx.constructor("dane_eevv", "https://ejemplo.test")
        salida.agregar("mortalidad_general_defunciones", MEDELLIN, str(anio), f"{anio}-12-31", valor=valor)
        return salida

    ctx.previo = pl.concat([fila(actual - atras, 1).tabla() for atras in (4, 3, 2)])
    monkeypatch.setattr(extract_dane, "elegir_archivo", lambda enlaces, anio: (enlaces[0], False))
    monkeypatch.setattr(
        extract_dane, "_procesar_anio",
        lambda ctx, salida, anio, url, preliminar: salida.filas.extend(fila(anio, 2).filas),
    )
    tabla = extract_dane.extraer(ctx).sort("periodo")
    assert tabla["periodo"].to_list() == [str(actual - atras) for atras in (4, 3, 2, 1, 0)]
    assert tabla["valor"].to_list() == [1, 1, 2, 2, 2]  # lo releído reemplaza lo guardado

