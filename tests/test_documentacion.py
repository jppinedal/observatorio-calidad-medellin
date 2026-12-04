"""Lo que afirma la documentación: enlaces, comandos, fuentes, páginas y ausencias."""

import importlib.util
import json
import re

import pytest

from etl import run
from etl.config import Rutas

RAIZ = Rutas().raiz
DOCUMENTOS = sorted(
    [RAIZ / "README.md", RAIZ / "CLAUDE.md", RAIZ / "etl" / "README.md",
     RAIZ / "data" / "manual" / "reps" / "README.md", *(RAIZ / "docs").glob("*.md")]
)
BLOQUE = re.compile(r"^```.*?^```", re.S | re.M)
ENLACE = re.compile(r"\]\(([^)\s]+)\)")


def leer(ruta) -> str:
    return ruta.read_text(encoding="utf-8")


def nombre(ruta) -> str:
    return ruta.relative_to(RAIZ).as_posix()


@pytest.fixture(scope="module")
def catalogo() -> dict:
    return json.loads(leer(Rutas().catalogo))


@pytest.fixture(scope="module")
def readme() -> str:
    return leer(RAIZ / "README.md")


@pytest.mark.parametrize("documento", DOCUMENTOS, ids=nombre)
def test_los_enlaces_internos_existen(documento):
    texto = BLOQUE.sub("", leer(documento))
    internos = [e for e in ENLACE.findall(texto) if not re.match(r"(https?:|mailto:|#)", e)]
    rotos = [e for e in internos if not (documento.parent / e.split("#")[0]).exists()]
    assert not rotos


@pytest.mark.parametrize("documento", DOCUMENTOS, ids=nombre)
def test_los_comandos_existen(documento):
    texto = leer(documento)
    guiones = json.loads(leer(RAIZ / "package.json"))["scripts"]
    assert set(re.findall(r"npm run ([\w:-]+)", texto)) <= set(guiones)
    for modulo in re.findall(r"python(?:\.exe)? -m (etl[\w.]*)", texto):
        assert importlib.util.find_spec(modulo), modulo
    fuentes = {e.FUENTE for e in run.EXTRACTORES}
    for opciones in re.findall(r"-m etl\.run((?: +--?[\w-]+(?: +(?!--)\w+)*)+)", texto):
        assert set(re.findall(r"--[\w-]+", opciones)) <= {"--solo", "--sin-extraer", "--estricto"}
        pedidas = re.search(r"--solo((?: +(?!--)\w+)+)", opciones)
        assert not pedidas or set(pedidas.group(1).split()) <= fuentes


def test_el_readme_lista_cada_fuente_con_su_licencia(readme, catalogo):
    filas = readme.splitlines()
    for fuente in catalogo["fuentes"].values():
        fila = f"| [{fuente['nombre']}]({fuente['url']}) | {fuente['licencia']} |"
        assert fila in filas, fuente["nombre"]
        if cita := fuente.get("cita"):
            assert cita in " ".join(readme.split())


def test_el_readme_lista_lo_que_no_esta_disponible(readme, catalogo):
    seccion = readme.split("## Lo que no está disponible")[1].split("\n## ")[0]
    nombres = re.findall(r"^\| (.+?) \|", seccion, re.M)
    assert nombres[1:] == [d["nombre"] for d in catalogo["no_disponibles"]]  # sin el encabezado


def test_el_readme_describe_cada_pagina(readme):
    codigo = leer(RAIZ / "src" / "lib" / "secciones.ts")
    paginas = re.findall(r'\{ ruta: "[^"]+", titulo: "([^"]+)" \}', codigo)
    seccion = readme.split("## Qué muestra")[1].split("\n## ")[0]
    assert len(paginas) > 5
    assert re.findall(r"^\| (.+?) \|", seccion, re.M)[1:] == paginas


def test_las_reglas_con_numeros_coinciden_con_el_codigo(readme):
    texto = " ".join(readme.split())
    semaforo = leer(RAIZ / "src" / "lib" / "semaforo.ts")
    tolerancia = float(re.search(r"TOLERANCIA = ([\d.]+)", semaforo).group(1))
    assert f"hasta un {tolerancia:.0%}".replace("%", " %") in texto
    from etl.config import MIN_AFILIADOS_TASA, UMBRAL_SUPRESION

    assert f"conteos de 1 a {UMBRAL_SUPRESION - 1}" in texto
    assert f"con menos de {MIN_AFILIADOS_TASA:,}".replace(",", ".") in texto


def test_el_readme_acredita_a_los_autores_del_sitio(readme):
    codigo = leer(RAIZ / "src" / "lib" / "creditos.ts")
    autores = re.findall(r'^\s+"([^"]+)",$', codigo.split("autores:")[1].split("]")[0], re.M)
    assert len(autores) >= 4
    seccion = " ".join(readme.split("## Créditos")[1].split("\n## ")[0].split())
    assert all(autor in seccion for autor in autores)
    for campo in ("reto", "catedra", "universidad"):
        assert re.search(rf'{campo}: "([^"]+)"', codigo).group(1) in seccion


def test_la_licencia_del_codigo_es_la_declarada(readme):
    assert leer(RAIZ / "LICENSE").startswith("MIT License")
    assert json.loads(leer(RAIZ / "package.json"))["license"] == "MIT"
    seccion = " ".join(readme.split("## Licencia")[1].split("\n## ")[0].split())
    assert "[licencia MIT](LICENSE)" in seccion and "**no cubre los datos**" in seccion


def test_la_guia_de_mantenimiento_cubre_cada_fuente():
    guia = leer(RAIZ / "docs" / "mantenimiento.md")
    for extractor in run.EXTRACTORES:
        assert f"| `{extractor.FUENTE}` |" in guia, extractor.FUENTE
