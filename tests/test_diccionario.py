"""El diccionario de datos describe todo lo publicado y lo que afirma es cierto."""

import csv
import json

import polars as pl
import pytest

from etl import diccionario
from etl.common.catalogo import TIPOS_SUPRESION, Catalogo
from etl.config import DIMENSIONES, MIN_AFILIADOS_TASA, UMBRAL_SUPRESION, Rutas

RUTAS = Rutas()
PARQUET = RUTAS.publico / "observatorio.parquet"
sin_etl = pytest.mark.skipif(not PARQUET.exists(), reason="aún no se ha corrido el ETL")


def con_datos(prueba):
    """Marca una prueba que mira los datos publicados."""
    return pytest.mark.datos(sin_etl(prueba))


def leer_json(ruta):
    return json.loads(ruta.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def datos():
    return pl.read_parquet(PARQUET)


@pytest.fixture(scope="module")
def catalogo():
    return Catalogo.cargar(RUTAS.catalogo).contenido


def test_describe_cada_columna_de_cada_tabla():
    columnas = diccionario.columnas_por_tabla()  # falla si difiere de un esquema
    assert set(columnas) == set(diccionario.TABLAS)
    assert all(c["descripcion"] and c["tipo"] for tabla in columnas.values() for c in tabla)


def test_una_columna_sin_describir_se_detecta(monkeypatch):
    incompleto = dict(diccionario.COLUMNAS_IPS)
    del incompleto["direccion"]
    monkeypatch.setattr(diccionario, "COLUMNAS_IPS", incompleto)
    with pytest.raises(ValueError, match="direccion"):
        diccionario.columnas_por_tabla()


def test_describe_los_codigos():
    assert tuple(diccionario.DIMENSIONES) == DIMENSIONES
    assert set(diccionario.SUPRESION) == set(TIPOS_SUPRESION)


def test_periodo_sin_formato_documentado_falla():
    assert diccionario.formato_periodo("2026-S1") == "2026-S1"
    with pytest.raises(ValueError):
        diccionario.formato_periodo("2026-T1")


@con_datos
def test_describe_los_campos_del_catalogo(catalogo):
    campos = {campo for ficha in catalogo["indicadores"] for campo in ficha}
    assert campos <= set(diccionario.CAMPOS_FICHA), campos - set(diccionario.CAMPOS_FICHA)
    assert {f["sentido"] for f in catalogo["indicadores"]} <= set(diccionario.SENTIDOS)


@con_datos
def test_lo_publicado_esta_al_dia(datos, catalogo):
    esperado = diccionario.construir(datos, catalogo)
    assert leer_json(RUTAS.publico / "diccionario.json") == esperado
    assert RUTAS.diccionario.read_text(encoding="utf-8") == diccionario.a_markdown(esperado, catalogo)


@con_datos
def test_cada_indicador_aparece_una_vez(catalogo):
    texto = RUTAS.diccionario.read_text(encoding="utf-8")
    for ficha in catalogo["indicadores"]:
        assert texto.count(f"\n`{ficha['id']}`") == 1, ficha["id"]


@con_datos
def test_describe_los_demas_archivos():
    estado = leer_json(RUTAS.publico / "estado.json")["fuentes"]
    campos_estado = set(diccionario.OTROS_ARCHIVOS["estado.json"]["campos"])
    assert all(set(f) <= campos_estado for f in estado.values())
    for nombre in ("manifiesto.json", "indicadores.json", "diccionario.json"):
        assert set(leer_json(RUTAS.publico / nombre)) == set(diccionario.OTROS_ARCHIVOS[nombre]["campos"]), nombre
    mapa = leer_json(RUTAS.publico / "geo" / "comunas.geojson")
    assert set(mapa["features"][0]["properties"]) == set(diccionario.OTROS_ARCHIVOS["geo/comunas.geojson"]["campos"])


@con_datos
def test_describe_las_tablas_de_pdf():
    archivos = {r.name: r for r in RUTAS.pdf_csv.glob("*.csv")}
    assert set(archivos) == set(diccionario.TABLAS_PDF)
    for nombre, ruta in archivos.items():
        with ruta.open(encoding="utf-8", newline="") as archivo:
            assert next(csv.reader(archivo)) == list(diccionario.TABLAS_PDF[nombre]["columnas"]), nombre


# --- Afirmaciones del texto, comprobadas contra los datos -----------------------------

@con_datos
def test_numerador_segun_el_tipo_de_conteo(datos):
    def filas(*prefijos):
        return datos.filter(
            pl.any_horizontal(pl.col("indicador_id").str.starts_with(p) for p in prefijos)
        )

    repiten = filas("mortalidad_general_defunciones", "mortalidad_gran_causa_defunciones",
                    "aph_registros", "reclamos_").filter(
        ~pl.col("indicador_id").str.ends_with("_tasa"), pl.col("indicador_id") != "reclamos_tasa_oficial",
        ~pl.col("suprimido"),
    )
    assert repiten.height and repiten.filter(pl.col("numerador") != pl.col("valor")).height == 0
    assert repiten["numerador"].null_count() == 0
    sin_numerador = filas("poblacion", "afiliados_bdua", "reps_", "camas_", "capacidad_", "ambulancias")
    assert sin_numerador.height and sin_numerador["numerador"].null_count() == sin_numerador.height


@con_datos
def test_celdas_vacias_y_ocultas(datos):
    sin_calculo = datos.filter(
        pl.col("valor").is_null() & ~pl.col("suprimido"), pl.col("n_excluidos").fill_null(0) == 0
    )
    assert set(sin_calculo["territorio_cod"]) <= {"05001-C99"}
    assert set(sin_calculo["indicador_id"]) <= {"mortalidad_general_comuna"}
    denominadores = datos.filter(pl.col("suprimido"))["denominador"].drop_nulls()
    assert denominadores.min() >= UMBRAL_SUPRESION


@con_datos
def test_columnas_que_solo_existen_en_algunas_filas(datos):
    con_reportantes = datos.filter(pl.col("n_reportantes").is_not_null())
    assert set(con_reportantes["fuente"]) == {"sispro_res256"}
    assert con_reportantes["ips_codigo_habilitacion"].null_count() == con_reportantes.height
    assert set(datos.filter(pl.col("es_preliminar"))["fuente"]) <= {"dane_eevv"}
    sin_codigo = datos.filter(pl.col("eps").is_not_null() & pl.col("eps_codigo").is_null())
    assert set(sin_codigo["fuente"]) <= {"minsalud_pdf"}
    tasas_eps = datos.filter(pl.col("indicador_id").is_in(["reclamos_por_eps_tasa", "reclamos_eps_macromotivo_tasa"]))
    assert tasas_eps["denominador"].drop_nulls().min() >= MIN_AFILIADOS_TASA


@con_datos
def test_el_detalle_no_supera_el_total(datos):
    medellin = datos.filter(
        pl.col("fuente") == "sispro_res256", pl.col("territorio_cod") == "05001"
    )
    clave = ["indicador_id", "periodo"]
    detalle = (
        medellin.filter(pl.col("ips_codigo_habilitacion").is_not_null())
        .group_by(clave).agg(suma=pl.col("denominador").sum())
    )
    total = medellin.filter(pl.col("ips_codigo_habilitacion").is_null()).select(*clave, "denominador")
    cruce = detalle.join(total, on=clave, how="inner")
    assert cruce.height and cruce.filter(pl.col("suma") > pl.col("denominador")).height == 0


@con_datos
def test_valores_del_directorio():
    tablas = {n: pl.read_parquet(RUTAS.cache / "directorio" / f"{n}.parquet") for n in ("ips", "capacidad_sedes")}
    assert set(tablas["ips"]["naturaleza_juridica"].drop_nulls()) <= {"Pública", "Privada", "Mixta"}
    assert set(tablas["capacidad_sedes"]["grupo"]) <= {
        "CAMAS", "CAMILLAS", "SALAS", "CONSULTORIOS", "SILLAS", "AMBULANCIAS", "UNIDAD MOVIL"
    }
