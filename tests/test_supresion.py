import polars as pl

from etl.common import esquema, supresion
from etl.extract_gobant import anios_a_ocultar


def aplicar(constructor, catalogo):
    return esquema.validar(supresion.aplicar(constructor.tabla(), catalogo))


def por(df, columna):
    return {f[columna]: f for f in df.to_dicts()}


def test_conteos_entre_1_y_4_se_ocultan(constructor, catalogo):
    for anio, n in {"2020": 0, "2021": 1, "2022": 4, "2023": 5}.items():
        constructor.agregar("conteo", "05001", anio, f"{anio}-12-31", valor=n, numerador=n)
    filas = por(aplicar(constructor, catalogo), "periodo")
    assert filas["2020"]["valor"] == 0 and not filas["2020"]["suprimido"]
    assert filas["2023"]["valor"] == 5
    for anio in ("2021", "2022"):
        assert filas[anio]["suprimido"]
        assert filas[anio]["valor"] is None and filas[anio]["numerador"] is None


def test_proporcion_oculta_por_numerador_o_denominador(constructor, catalogo):
    casos = {"2020": (3, 100), "2021": (0, 4), "2022": (50, 100)}
    for anio, (n, d) in casos.items():
        constructor.agregar("proporcion", "05", anio, f"{anio}-12-31", valor=n / d, numerador=n, denominador=d)
    filas = por(aplicar(constructor, catalogo), "periodo")
    assert filas["2020"]["suprimido"] and filas["2020"]["denominador"] == 100
    assert filas["2021"]["suprimido"] and filas["2021"]["denominador"] is None
    assert filas["2022"]["valor"] == 0.5


def test_promedio_solo_depende_de_las_personas(constructor, catalogo):
    constructor.agregar("promedio", "05", "2020", "2020-12-31", valor=2, numerador=4, denominador=2)
    constructor.agregar("promedio", "05", "2021", "2021-12-31", valor=0.3, numerador=3, denominador=10)
    filas = por(aplicar(constructor, catalogo), "periodo")
    assert filas["2020"]["suprimido"]
    assert filas["2021"]["valor"] == 0.3


def test_cifras_de_oferta_no_se_ocultan(constructor, catalogo):
    constructor.agregar("libre", "05001", "2026-03", "2026-03-12", valor=2)
    assert aplicar(constructor, catalogo)["valor"].to_list() == [2.0]


def test_supresion_complementaria_oculta_la_siguiente_mas_pequena(constructor, catalogo):
    for categoria, n in {"a": 2, "b": 7, "c": 30, "d": 0}.items():
        constructor.agregar("por_categoria", "05001", "2026-S1", "2026-06-30", valor=n, numerador=n, categoria=categoria)
    filas = por(aplicar(constructor, catalogo), "categoria")
    assert filas["a"]["suprimido"] and filas["b"]["suprimido"]
    assert filas["c"]["valor"] == 30 and filas["d"]["valor"] == 0


def test_supresion_complementaria_es_estable(constructor, catalogo):
    for categoria, n in {"a": 2, "b": 7, "c": 30}.items():
        constructor.agregar("por_categoria", "05001", "2026-S1", "2026-06-30", valor=n, numerador=n, categoria=categoria)
    una = aplicar(constructor, catalogo)
    assert supresion.aplicar(una, catalogo).equals(una)


def test_supresion_complementaria_en_dos_dimensiones(constructor, catalogo):
    valores = {("e1", "a"): 2, ("e1", "b"): 20, ("e2", "a"): 30, ("e2", "b"): 40}
    for (eps, categoria), n in valores.items():
        constructor.agregar(
            "por_eps_y_categoria", "05001", "2026-S1", "2026-06-30", valor=n, numerador=n,
            categoria=categoria, eps_codigo=eps, eps=eps.upper(),
        )
    df = aplicar(constructor, catalogo)
    for columna in ("categoria", "eps_codigo"):
        ocultas = df.group_by(columna).agg(n=pl.col("suprimido").sum())["n"].to_list()
        assert all(n != 1 for n in ocultas), columna


def test_una_sola_ips_oculta_arrastra_otra(constructor, catalogo):
    for codigo, n in {"050010000001": 3, "050010000002": 9, "050010000003": 50}.items():
        constructor.agregar(
            "proporcion", "05001", "2026-03", "2026-03-31", valor=n / 100, numerador=n,
            denominador=100, ips_codigo=codigo, ips_nombre=codigo,
        )
    filas = por(aplicar(constructor, catalogo), "ips_codigo_habilitacion")
    assert [filas[c]["suprimido"] for c in sorted(filas)] == [True, True, False]


def test_ventana_materna_no_permite_deducir_un_solo_anio():
    assert anios_a_ocultar({2023: 2, 2024: 4, 2025: 5}, [2023, 2024, 2025]) == {2023, 2024}
    assert anios_a_ocultar({2023: 2, 2024: 9, 2025: 7}, [2023, 2024, 2025]) == {2023, 2025}
    assert anios_a_ocultar({2023: 8, 2024: 9, 2025: 7}, [2023, 2024, 2025]) == set()
