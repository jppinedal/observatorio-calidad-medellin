"""Controles sobre los datos publicados en el repositorio (public/data y data/cache)."""

import json
import zipfile

import polars as pl
import pytest

from etl.common import directorio, esquema
from etl.common.catalogo import Catalogo
from etl.config import MEDELLIN, UMBRAL_SUPRESION, Rutas
from etl.load import TAMANO_MAXIMO_JSON, ZIP_CSV

RUTAS = Rutas()
PARQUET = RUTAS.publico / "observatorio.parquet"
pytestmark = [
    pytest.mark.datos,
    pytest.mark.skipif(not PARQUET.exists(), reason="aún no se ha corrido el ETL"),
]


@pytest.fixture(scope="module")
def datos() -> pl.DataFrame:
    return pl.read_parquet(PARQUET)


@pytest.fixture(scope="module")
def catalogo() -> Catalogo:
    return Catalogo.cargar(RUTAS.catalogo)


def tablas_versionadas():
    return [PARQUET, *sorted(RUTAS.cache.glob("*.parquet"))]


@pytest.mark.parametrize("ruta", tablas_versionadas(), ids=lambda r: r.stem)
def test_cumple_el_esquema(ruta):
    esquema.validar(pl.read_parquet(ruta))


@pytest.mark.parametrize("ruta", tablas_versionadas(), ids=lambda r: r.stem)
def test_no_hay_celdas_pequenas_visibles(ruta, catalogo):
    df = pl.read_parquet(ruta)
    tipos = {i: f["tipo_supresion"] for i, f in catalogo.indicadores.items()}
    tipo = pl.col("indicador_id").replace_strict(tipos, return_dtype=pl.String)

    def pequeno(columna):
        return columna.is_not_null() & (columna >= 1) & (columna < UMBRAL_SUPRESION)

    fugas = df.filter(
        ((tipo == "conteo") & pequeno(pl.coalesce("numerador", "valor")))
        | ((tipo == "proporcion") & (pequeno(pl.col("numerador")) | pequeno(pl.col("denominador"))))
        | ((tipo == "promedio") & pequeno(pl.col("denominador")))
        | (pl.col("suprimido") & (pl.col("valor").is_not_null() | pl.col("numerador").is_not_null()))
    )
    assert fugas.height == 0, fugas.head(5)


def test_ninguna_celda_oculta_queda_sola_en_su_desglose(datos, catalogo):
    for indicador, ficha in catalogo.indicadores.items():
        for columna in ficha.get("desgloses", []):
            fuera = {columna, "eps"} if columna == "eps_codigo" else {columna}
            grupo = [c for c in esquema.CLAVE if c not in fuera]
            partes = datos.filter((pl.col("indicador_id") == indicador) & pl.col(columna).is_not_null())
            if not partes.height:
                continue
            solas = (
                partes.group_by(grupo)
                .agg(
                    ocultas=pl.col("suprimido").sum(),
                    otras=(~pl.col("suprimido") & (pl.coalesce("numerador", "valor") > 0)).sum(),
                )
                .filter((pl.col("ocultas") == 1) & (pl.col("otras") > 0))
            )
            assert solas.height == 0, f"{indicador} / {columna}: {solas.head(3)}"


def test_todos_los_indicadores_tienen_ficha_y_datos(datos, catalogo):
    publicados = set(datos["indicador_id"].unique())
    assert publicados == set(catalogo.indicadores)
    campos = ("nombre", "definicion", "formula", "numerador", "denominador", "unidad", "sentido",
              "fuente", "enlace_ficha")
    for ficha in catalogo.indicadores.values():
        for campo in campos:
            assert ficha.get(campo), f"{ficha['id']} sin {campo}"
        assert ficha["fuente"] in catalogo.contenido["fuentes"]
        assert ficha["ficha_oficial"] == (ficha["fuente"] == "sispro_res256"), ficha["id"]
        if ficha["ficha_oficial"]:
            assert "fichas-tecnicas" in ficha["enlace_ficha"] and "#page=" in ficha["enlace_ficha"]


def test_los_indicadores_de_la_resolucion_comparan_tres_territorios(datos):
    comparables = datos.filter(
        pl.col("indicador_id").str.starts_with("res256_p")
        & pl.col("ips_codigo_habilitacion").is_null()
    )
    por_indicador = comparables.group_by("indicador_id").agg(pl.col("territorio_cod").unique().sort())
    for indicador, territorios in por_indicador.iter_rows():
        assert territorios == ["00", "05", MEDELLIN], indicador


def test_ninguna_proporcion_publicada_supera_su_denominador(datos, catalogo):
    con_regla = [i for i, f in catalogo.indicadores.items() if f.get("excluye_imposibles")]
    assert con_regla
    filas = datos.filter(pl.col("indicador_id").is_in(con_regla))
    assert filas.filter(pl.col("numerador") > pl.col("denominador")).height == 0
    assert filas["n_excluidos"].null_count() == 0
    otras = datos.filter(~pl.col("indicador_id").is_in(con_regla))
    assert otras["n_excluidos"].null_count() == otras.height
    detalle = filas.filter(pl.col("ips_codigo_habilitacion").is_not_null())
    excluidos = detalle.filter(pl.col("n_excluidos") > 0)
    assert excluidos["n_excluidos"].eq(1).all()
    for columna in ("valor", "numerador", "denominador"):
        assert excluidos[columna].null_count() == excluidos.height


def test_el_detalle_por_ips_es_solo_de_medellin(datos):
    ips = datos.filter(pl.col("ips_codigo_habilitacion").is_not_null())
    assert ips["territorio_cod"].unique().to_list() == [MEDELLIN]
    assert ips["ips_codigo_habilitacion"].str.starts_with(MEDELLIN).all()


def test_los_json_son_validos_y_livianos(datos):
    filas = 0
    for ruta in RUTAS.publico.rglob("*.json"):
        assert ruta.stat().st_size <= TAMANO_MAXIMO_JSON, ruta.name
        contenido = json.loads(ruta.read_text(encoding="utf-8"))
        if ruta.parent.name in ("series", "ips"):
            columnas = set(contenido["comunes"]) | set(contenido["columnas"])
            assert columnas == set(esquema.COLUMNAS), ruta.name
            filas += len(contenido["filas"])
    assert filas == datos.height


def test_el_detalle_con_nombre_es_solo_de_instituciones(datos):
    instituciones = directorio.leer(RUTAS)["ips"]
    directorio.INSTITUCIONES.validate(instituciones)
    conocidos = set(instituciones["codigo_prestador"])
    detalle = set(datos["ips_codigo_habilitacion"].drop_nulls().str.slice(0, 10))
    assert detalle <= conocidos, sorted(detalle - conocidos)[:5]


def test_la_capacidad_por_sede_cruza_con_el_directorio():
    tablas = directorio.leer(RUTAS)
    directorio.CAPACIDAD.validate(tablas["capacidad_sedes"])
    sedes = set(tablas["ips"]["codigo_habilitacion"])
    assert set(tablas["capacidad_sedes"]["codigo_habilitacion"]) <= sedes


def test_la_descarga_csv_trae_todos_los_datos(datos, catalogo):
    with zipfile.ZipFile(RUTAS.publico / ZIP_CSV) as paquete:
        assert set(paquete.namelist()) == {
            "LEEME.txt", "capacidad_sedes.csv", "diccionario.csv", "indicadores.csv", "ips.csv",
            "observatorio.csv",
        }
        completo = pl.read_csv(paquete.read("observatorio.csv"), infer_schema=False)
        fichas = pl.read_csv(paquete.read("indicadores.csv"), infer_schema=False)
    assert completo.height == datos.height and completo.columns == datos.columns
    assert fichas.height == len(catalogo.indicadores)


def test_estan_las_comunas():
    mapa = json.loads((RUTAS.publico / "geo" / "comunas.geojson").read_text(encoding="utf-8"))
    assert len(mapa["features"]) == 21


def test_no_quedan_descargas_crudas_en_los_datos():
    sospechosos = [
        r for carpeta in (RUTAS.publico, RUTAS.cache, RUTAS.pdf_csv)
        for r in carpeta.rglob("*") if r.suffix.lower() in {".zip", ".txt", ".pdf", ".xlsx", ".xls"}
    ]
    assert sospechosos == [RUTAS.publico / ZIP_CSV]  # la única: nuestra descarga en CSV
