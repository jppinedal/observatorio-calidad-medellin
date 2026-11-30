"""Diccionario de datos: describe cada archivo, columna y código publicado.

Las descripciones viven aquí; los tipos salen de los esquemas y la cobertura se calcula con
los datos de cada corrida, así el diccionario no se desactualiza. `load.py` lo publica en:

  docs/diccionario-datos.md      para leer
  public/data/diccionario.json   para la app
  descargas/*.zip (diccionario.csv)
"""

from __future__ import annotations

import re

import polars as pl

from etl.common import directorio, esquema
from etl.common.comunas import COMUNAS, territorio_comuna
from etl.config import MIN_AFILIADOS_TASA, UMBRAL_SUPRESION

TIPOS = {pl.String: "texto", pl.Float64: "decimal", pl.Int64: "entero", pl.Boolean: "lógico"}

# --- Tablas ---------------------------------------------------------------------------

COLUMNAS_INDICADORES = {
    "indicador_id": "Identificador del indicador. Cruza con `id` de indicadores.json.",
    "dimension": "Grupo temático (ver Códigos).",
    "fuente": "Identificador de la fuente (ver Códigos).",
    "territorio_cod": "Código del territorio: DIVIPOLA, `00` para el país y `05001-Cnn` para comunas.",
    "territorio": "Nombre del territorio.",
    "ips_codigo_habilitacion": "Código REPS de la sede, 12 dígitos. Solo en el detalle por institución de Medellín.",
    "ips_nombre": "Nombre de la institución según SISPRO. Vacío en filas por territorio.",
    "eps": "Nombre de la EPS; en reclamos incluye el régimen. Vacío cuando la fila no es de una EPS.",
    "periodo": "Periodo de la cifra (ver Formatos de periodo).",
    "valor": "Valor en la unidad de la fila. Vacío si está oculto o no se puede calcular.",
    "numerador": "Numerador de la tasa o del promedio. En los conteos de defunciones, reclamos y registros de atención repite el valor; en la mortalidad por comuna son las defunciones. Vacío si está oculto o no aplica (población, afiliados y oferta).",
    "denominador": f"Denominador de la tasa o del promedio. En una celda oculta solo se conserva si es de al menos {UMBRAL_SUPRESION}. Vacío si no aplica.",
    "unidad": "Unidad de `valor`.",
    "fecha_corte": "Último día que cubre la cifra, AAAA-MM-DD. En REPS y BDUA, la fecha de la foto.",
    "es_preliminar": "`true` si la fuente marca la cifra como preliminar. `false` también cuando la fuente no hace esa distinción.",
    "url_fuente": "Página, informe o archivo del que sale la cifra.",
    "eps_codigo": "Código de la EPS en Supersalud y BDUA; une reclamos con afiliados. La encuesta no lo trae.",
    "categoria": "Desglose: causa de muerte, motivo de reclamo, tipo de capacidad, naturaleza jurídica, finalización o respuesta. Vacío en totales.",
    "n_reportantes": "Cuántos prestadores, incluidos profesionales independientes, entran en un total por territorio de la Res. 256, sin contar los excluidos. Vacío en las demás filas.",
    "n_excluidos": "Reportes excluidos por tener numerador mayor que el denominador (proporciones de la Res. 256). En un total, cuántos; en el detalle por institución, `1` si ese reporte se excluyó y queda sin cifras. Vacío donde la regla no aplica.",
    "suprimido": "`true` si la cifra se ocultó por privacidad o para que otra no se deduzca.",
}

COLUMNAS_IPS = {
    "codigo_habilitacion": "Código REPS de la sede, 12 dígitos. Une con `ips_codigo_habilitacion`.",
    "codigo_prestador": "Primeros 10 dígitos: identifica al prestador, que puede tener varias sedes.",
    "nombre_prestador": "Razón social del prestador.",
    "nombre_sede": "Nombre de la sede; si el REPS no lo trae, repite el del prestador.",
    "clase": "`IPS` o `Transporte especial de pacientes`.",
    "naturaleza_juridica": "`Pública`, `Privada` o `Mixta`.",
    "es_ese": "`true` si es una Empresa Social del Estado.",
    "direccion": "Dirección de la sede.",
    "fecha_corte": "Fecha de corte del REPS publicado en datos abiertos.",
}

COLUMNAS_CAPACIDAD = {
    "codigo_habilitacion": "Código REPS de la sede. Une con el directorio.",
    "grupo": "Grupo de capacidad: camas, camillas, salas, consultorios, sillas, ambulancias o unidad móvil.",
    "descripcion": "Tipo dentro del grupo, con los nombres del REPS.",
    "cantidad": "Unidades declaradas.",
    "fecha_corte": "Fecha de corte del dataset de capacidad.",
}

TABLAS = {
    "indicadores": {
        "titulo": "Indicadores (formato largo)",
        "archivos": ["observatorio.parquet", "series/<dimensión>.json", "ips/<indicador>.json", "observatorio.csv (en el ZIP)"],
        "descripcion": "Una fila por indicador, territorio o institución, desglose y periodo.",
    },
    "ips": {
        "titulo": "Directorio de instituciones",
        "archivos": ["directorio/ips.json", "ips.csv (en el ZIP)"],
        "descripcion": "Una fila por sede de IPS o de transporte especial de Medellín, solo con NIT.",
    },
    "capacidad_sedes": {
        "titulo": "Capacidad instalada por sede",
        "archivos": ["directorio/capacidad_sedes.json", "capacidad_sedes.csv (en el ZIP)"],
        "descripcion": "Una fila por sede y tipo de capacidad. Es una foto antigua (2022) y no equivale a los servicios habilitados.",
    },
}

# --- Códigos --------------------------------------------------------------------------

DIMENSIONES = {
    "seguridad_efectividad": "Seguridad y efectividad",
    "mortalidad": "Mortalidad",
    "urgencias_traslados": "Urgencias y traslados",
    "percepcion_experiencia": "Percepción y experiencia",
    "oferta": "Contexto de oferta",
    "contexto": "Denominadores: población y afiliados",
}
SENTIDOS = {
    "mayor_es_mejor": "Más alto es mejor",
    "menor_es_mejor": "Más bajo es mejor",
    "neutro": "Sin juicio de valor: no lleva semáforo",
}
SUPRESION = {
    "conteo": f"Se oculta un conteo entre 1 y {UMBRAL_SUPRESION - 1}",
    "proporcion": f"Se oculta si el numerador o el denominador están entre 1 y {UMBRAL_SUPRESION - 1}",
    "promedio": f"Se oculta si el denominador (personas) está entre 1 y {UMBRAL_SUPRESION - 1}",
    "ninguna": "No se oculta: cifras de oferta, población o porcentajes publicados sin conteos",
}
FORMATOS_PERIODO = (
    (r"^\d{4}$", "2025", "Un año. Si es preliminar y la fecha de corte es anterior al 31 de diciembre, cubre solo hasta esa fecha."),
    (r"^\d{4}-\d{2}$", "2026-09", "Mes en que cierra el corte. En SISPRO la ventana de cada corte no está documentada; en la tasa oficial de reclamos es el acumulado desde enero; en REPS y BDUA, el mes de la foto."),
    (r"^\d{4}-S[12]$", "2026-S1", "Semestre."),
    (r"^\d{4}-\d{4}$", "2023-2025", "Acumulado de varios años."),
)

REGLAS = (
    "Valor vacío con `suprimido = true`: oculto por privacidad. No es cero.",
    "Valor vacío con `suprimido = false`: no se puede calcular (la mortalidad de la comuna «sin información» no tiene población) o, en el detalle con `n_excluidos = 1`, el reporte se excluyó.",
    "En las proporciones de la Res. 256 los totales excluyen los reportes con numerador mayor que el denominador; `n_excluidos` dice cuántos. La regla no detecta otros errores de reporte.",
    "Un periodo que no aparece es un periodo sin reporte. No es cero.",
    "No sume ni promedie tasas: vuelva a dividir la suma de numeradores por la de denominadores.",
    "En un desglose con celdas ocultas, la suma de las partes no alcanza el total.",
    "Los totales de la Res. 256 incluyen a todos los que reportan; el detalle solo a las instituciones. La suma del detalle no alcanza el total.",
    "No una en una misma serie los periodos separados por un quiebre de serie.",
    "No compare cifras por lugar de residencia con cifras por lugar de atención u ocurrencia.",
    f"No hay tasa de reclamos para una EPS con menos de {MIN_AFILIADOS_TASA:,} afiliados en el territorio.".replace(",", "."),
)

CRUCES = (
    ("indicadores.indicador_id", "indicadores.json → indicadores[].id", "Ficha de cada indicador"),
    ("indicadores.fuente", "indicadores.json → fuentes", "Licencia, enlace y cita"),
    ("indicadores.ips_codigo_habilitacion", "ips.codigo_habilitacion", "Algunas sedes que reportaron ya no están en el REPS vigente"),
    ("capacidad_sedes.codigo_habilitacion", "ips.codigo_habilitacion", "No todas las sedes tienen capacidad registrada"),
    ("reclamos: eps_codigo + territorio_cod", "afiliados_bdua: eps_codigo + territorio_cod", "Denominador de las tasas por EPS"),
    ("indicadores.territorio_cod (05001-Cnn)", "geo/comunas.geojson → territorio_cod", "Mapa por comuna"),
)

# --- Otros archivos --------------------------------------------------------------------

CAMPOS_FICHA = {
    "id": "Identificador del indicador.",
    "nombre": "Nombre corto.",
    "dimension": "Grupo temático.",
    "fuente": "Fuente (clave en `fuentes`).",
    "definicion": "Qué mide.",
    "formula": "Cómo se calcula.",
    "numerador": "Qué se cuenta arriba.",
    "denominador": "Qué se cuenta abajo, o «No aplica».",
    "unidad": "Unidad publicada.",
    "sentido": "Hacia dónde es mejor.",
    "tipo_supresion": "Regla de privacidad que le aplica.",
    "ficha_oficial": "`true` si la definición sale de una ficha técnica oficial.",
    "enlace_ficha": "Ficha técnica oficial (con página) o, si no existe, la fuente.",
    "ficha_codigo": "Código en las fichas de la Res. 256.",
    "unidad_ficha": "Unidad tal como la escribe la ficha.",
    "periodicidad_ficha": "Periodicidad que declara la ficha.",
    "notas": "Advertencias de lectura.",
    "quiebre_serie": "`{desde, nota}`: a partir de ese periodo la serie no es comparable.",
    "desgloses": "Columnas cuyas partes suman un total; guían la supresión complementaria.",
    "excluye_imposibles": "`true` si se excluyen los reportes con numerador mayor que el denominador.",
}

OTROS_ARCHIVOS = {
    "indicadores.json": {
        "descripcion": "Avisos, fuentes, ficha de cada indicador y lo que no está disponible.",
        "campos": {
            "avisos": "Textos que la app debe mostrar de forma visible.",
            "fuentes": "Por identificador: `nombre`, `url`, `licencia` y, si se exige, `cita`.",
            "indicadores": "Lista de fichas (campos en la tabla siguiente).",
            "no_disponibles": "Lo que no existe como dato abierto: `id`, `dimension`, `nombre`, `mensaje`, `alternativa`, `url`.",
        },
    },
    "estado.json": {
        "descripcion": "Último intento de cada fuente.",
        "campos": {
            "estado": "`ok` o `error`.",
            "ultimo_intento": "Fecha y hora UTC del último intento.",
            "ultimo_exito": "Fecha y hora UTC de la última extracción válida.",
            "mensaje": "Error del último intento, si falló.",
            "avisos": "Advertencias de la última extracción válida.",
            "filas": "Filas guardadas.",
            "fecha_corte_max": "Corte más reciente de la fuente.",
            "meta": "Detalles propios de cada fuente (archivos leídos, fechas de actualización).",
        },
    },
    "manifiesto.json": {
        "descripcion": "Resumen de lo publicado.",
        "campos": {
            "indicadores": "Por indicador: `filas`, `fecha_corte_min`, `fecha_corte_max`, `suprimidas`, `con_detalle_ips`.",
            "fecha_corte_afiliados_para_tasas": "Foto de la BDUA usada como denominador de las tasas de reclamos.",
            "archivos": "Tamaño en bytes de cada archivo publicado.",
        },
    },
    "geo/comunas.geojson": {
        "descripcion": "Polígonos de las 16 comunas y los 5 corregimientos.",
        "campos": {"territorio_cod": "`05001-Cnn`.", "nombre": "Tipo, número y nombre."},
    },
    "diccionario.json": {
        "descripcion": "Este diccionario en forma estructurada.",
        "campos": {
            "tablas": "Columnas de cada tabla, con tipo, obligatoriedad y descripción.",
            "codigos": "Valores posibles de las columnas codificadas.",
            "reglas": "Cómo leer los datos.",
            "cobertura": "Por indicador: territorios, desgloses, categorías y periodos disponibles.",
        },
    },
}

# Tablas extraídas de PDF (data/pdf_csv/). Se versionan en el repositorio; no se publican en la app.
TABLAS_PDF = {
    "encuesta_satisfaccion_2025_experiencia_eps.csv": {
        "descripcion": "Encuesta nacional de satisfacción 2025, tabla 14. Porcentajes con punto decimal; vacío si el informe no imprime cifra.",
        "columnas": {
            "eps": "EPS tal como la escribe el informe; incluye `INDICADOR NACIONAL`.",
            "Bueno": "% que respondió «bueno».", "Muy bueno": "% «muy bueno».",
            "Ni bueno ni malo": "% «ni bueno ni malo».", "Malo": "% «malo».", "Muy malo": "% «muy malo».",
        },
    },
    "encuesta_satisfaccion_2025_recomendaria_eps.csv": {
        "descripcion": "Encuesta nacional de satisfacción 2025, tabla 16. Porcentajes con punto decimal.",
        "columnas": {
            "eps": "EPS tal como la escribe el informe; incluye `INDICADOR NACIONAL`.",
            "No recomendaría": "% que no recomendaría su EPS.", "Sí recomendaría": "% que sí la recomendaría.",
        },
    },
    "evaluacion_actores_2025_reclamos_departamento.csv": {
        "descripcion": "Evaluación de actores 2025, tabla 13: reclamos de enero a diciembre de **2024**. Los valores son texto con formato colombiano, tal como se imprimen.",
        "columnas": {
            "DEPARTAMENTO": "Departamento o distrito; la última fila es el total.",
            "PROMEDIO MENSUAL RECLAMOS": "Reclamos promedio por mes.",
            "TOTAL, RECLAMOS EN SALUD": "Reclamos del año (punto de miles).",
            "%": "Participación en el total.",
            "TASA AFILIADOS 12 MESES": "Reclamos por 10.000 afiliados promedio del año (coma decimal).",
        },
    },
    "ranking_ips_2025_ips_por_departamento.csv": {
        "descripcion": "Ranking de IPS 2025, tabla 5: IPS por departamento según el REPS de diciembre de 2025.",
        "columnas": {
            "departamento": "Departamento; algunos distritos aparecen por separado.",
            "ips": "Número de IPS.",
        },
    },
}


# --- Construcción -----------------------------------------------------------------------

def _columnas(descripciones: dict[str, str], tipos: dict, obligatorias: set[str]) -> list[dict]:
    if list(descripciones) != list(tipos):
        diferencia = set(descripciones) ^ set(tipos)
        raise ValueError(f"El diccionario no coincide con el esquema: {sorted(diferencia) or 'orden distinto'}")
    return [
        {"columna": nombre, "tipo": TIPOS[tipos[nombre]], "obligatoria": nombre in obligatorias,
         "descripcion": texto}
        for nombre, texto in descripciones.items()
    ]


def columnas_por_tabla() -> dict[str, list[dict]]:
    salida = {
        "indicadores": _columnas(COLUMNAS_INDICADORES, esquema.COLUMNAS, set(esquema.OBLIGATORIAS))
    }
    for nombre, descripciones in (("ips", COLUMNAS_IPS), ("capacidad_sedes", COLUMNAS_CAPACIDAD)):
        obligatorias = {c for c, d in directorio.TABLAS[nombre].columns.items() if not d.nullable}
        salida[nombre] = _columnas(descripciones, directorio.tipos(nombre), obligatorias)
    return salida


def formato_periodo(periodo: str) -> str:
    """Ejemplo del formato al que pertenece un periodo."""
    for patron, ejemplo, _ in FORMATOS_PERIODO:
        if re.match(patron, periodo):
            return ejemplo
    raise ValueError(f"Formato de periodo sin documentar: {periodo}")


def cobertura(df: pl.DataFrame) -> dict[str, dict]:
    """Qué hay realmente de cada indicador en los datos publicados."""
    salida = {}
    for (indicador,), filas in df.sort("indicador_id").group_by("indicador_id", maintain_order=True):
        territoriales = filas.filter(pl.col("ips_codigo_habilitacion").is_null())
        codigos = territoriales["territorio_cod"].unique().to_list()
        territorios = sorted({"comunas" if "-C" in c else c for c in codigos})
        desgloses = [c for c in ("eps", "categoria") if filas[c].null_count() < filas.height]
        # Desgloses que además traen filas con la columna vacía, es decir, el total.
        con_total = [c for c in desgloses if territoriales[c].null_count() > 0]
        ordenadas = filas.sort("fecha_corte", "periodo")
        salida[indicador] = {
            "territorios": territorios,
            "detalle_ips": filas.height > territoriales.height,
            "desgloses": desgloses,
            "desgloses_con_total": con_total,
            "categorias": sorted(filas["categoria"].drop_nulls().unique().to_list()),
            "formatos_periodo": sorted({formato_periodo(p) for p in filas["periodo"].unique()}),
            "desde": ordenadas["periodo"][0],
            "hasta": ordenadas["periodo"][-1],
            "fecha_corte_max": ordenadas["fecha_corte"][-1],
            "con_preliminares": bool(filas["es_preliminar"].any()),
        }
    return salida


def construir(df: pl.DataFrame, catalogo: dict) -> dict:
    columnas = columnas_por_tabla()
    territorios = {"00": "Colombia", "05": "Antioquia", "05001": "Medellín"}
    territorios.update(dict(territorio_comuna(c) for c in COMUNAS))
    territorios.update([territorio_comuna("99")])
    return {
        "tablas": {n: {**datos, "columnas": columnas[n]} for n, datos in TABLAS.items()},
        "codigos": {
            "dimension": DIMENSIONES,
            "territorio_cod": territorios,
            "fuente": {i: f["nombre"] for i, f in catalogo.get("fuentes", {}).items()},
            "sentido": SENTIDOS,
            "tipo_supresion": SUPRESION,
            "periodo": [{"ejemplo": e, "patron": p, "significado": s} for p, e, s in FORMATOS_PERIODO],
        },
        "reglas": list(REGLAS),
        "cobertura": cobertura(df),
    }


def tabla_de_columnas() -> pl.DataFrame:
    """Para el ZIP de descargas: una fila por tabla y columna."""
    return pl.DataFrame(
        [{"tabla": t, **c} for t, columnas in columnas_por_tabla().items() for c in columnas]
    )


# --- Markdown -------------------------------------------------------------------------

def _celda(texto: object) -> str:
    return str(texto).replace("|", "\\|").replace("\n", " ")


def _tabla(encabezado: list[str], filas) -> list[str]:
    lineas = ["| " + " | ".join(encabezado) + " |", "|" + "---|" * len(encabezado)]
    lineas += ["| " + " | ".join(_celda(c) for c in fila) + " |" for fila in filas]
    return [*lineas, ""]


def _indicador(ficha: dict, datos: dict) -> list[str]:
    codigo = f" · ficha {ficha['ficha_codigo']}" if ficha.get("ficha_codigo") else ""
    enlace = "Ficha técnica oficial" if ficha.get("ficha_oficial") else "Fuente (sin ficha técnica oficial)"
    territorios = {"00": "Colombia", "05": "Antioquia", "05001": "Medellín", "comunas": "comunas de Medellín"}
    donde = ", ".join(territorios[t] for t in datos["territorios"])
    if datos["detalle_ips"]:
        donde += "; detalle por institución de Medellín"
    partes = []
    for columna in datos["desgloses"]:
        nombre = "EPS"
        if columna == "categoria":
            valores = datos["categorias"]
            lista = ", ".join(valores) if len(valores) <= 7 else f"{len(valores)} valores en diccionario.json"
            nombre = f"Categoría ({lista})"
        if columna in datos["desgloses_con_total"]:
            partes.append(f"{nombre}; el total es la fila con `{columna}` vacío")
        else:
            partes.append(f"{nombre}; sin fila de total en este indicador")
    desglose = ". ".join(partes) or "ninguno"
    rango = datos["desde"] if datos["desde"] == datos["hasta"] else f"{datos['desde']} a {datos['hasta']}"
    serie = f"{rango} (último corte {datos['fecha_corte_max']})"
    if datos["con_preliminares"]:
        serie += "; incluye cifras preliminares"
    lineas = [
        f"### {ficha.get('nombre', ficha['id'])}",
        "",
        f"`{ficha['id']}`{codigo}",
        "",
        ficha.get("definicion") or "",
        "",
        f"- **Unidad:** {ficha.get('unidad')}. **Sentido:** {SENTIDOS.get(ficha.get('sentido'), 'sin definir')}.",
        f"- **Fórmula:** {ficha.get('formula')}",
        f"- **Numerador:** {ficha.get('numerador')}",
        f"- **Denominador:** {ficha.get('denominador')}",
        f"- **Privacidad:** {SUPRESION[ficha['tipo_supresion']]}.",
        f"- **Territorios:** {donde}.",
        f"- **Desglose:** {desglose}.",
        f"- **Serie:** {serie}.",
        f"- **Fuente:** `{ficha.get('fuente')}`. [{enlace}]({ficha.get('enlace_ficha')})",
    ]
    if ficha.get("quiebre_serie"):
        quiebre = ficha["quiebre_serie"]
        lineas.append(f"- ⚠️ **Quiebre de serie desde {quiebre['desde']}:** {quiebre['nota']}")
    if ficha.get("notas"):
        lineas.append(f"- **Notas:** {ficha['notas']}")
    return [*lineas, ""]


def a_markdown(diccionario: dict, catalogo: dict) -> str:
    codigos = diccionario["codigos"]
    lineas = [
        "# Diccionario de datos",
        "",
        "> Lo genera el ETL en cada corrida a partir de `etl/diccionario.py`, el catálogo y los datos.",
        "> No lo edite a mano.",
        "",
        "## Cómo leer los datos",
        "",
        *[f"- {regla}" for regla in diccionario["reglas"]],
        "",
        *[f"- **{aviso}**" for aviso in catalogo.get("avisos", [])],
        "",
        "## Formato de los JSON de datos",
        "",
        "Los archivos de `series/`, `ips/` y `directorio/` tienen la forma",
        '`{"comunes": {...}, "columnas": [...], "filas": [[...]]}`. Cada fila completa son los',
        "valores de `comunes` más los de `filas` en el orden de `columnas`.",
        "",
    ]
    for tabla in diccionario["tablas"].values():
        lineas += [f"## {tabla['titulo']}", "", tabla["descripcion"], "",
                   "Archivos: " + ", ".join(f"`{a}`" for a in tabla["archivos"]) + ".", ""]
        lineas += _tabla(
            ["Columna", "Tipo", "Obligatoria", "Descripción"],
            ([f"`{c['columna']}`", c["tipo"], "sí" if c["obligatoria"] else "no", c["descripcion"]]
             for c in tabla["columnas"]),
        )
    lineas += ["## Formatos de periodo", ""]
    lineas += _tabla(["Ejemplo", "Significado"], ([f"`{p['ejemplo']}`", p["significado"]] for p in codigos["periodo"]))
    lineas += ["## Códigos", "", "### dimension", ""]
    lineas += _tabla(["Código", "Nombre"], ([f"`{c}`", n] for c, n in codigos["dimension"].items()))
    lineas += ["### territorio_cod", ""]
    lineas += _tabla(["Código", "Nombre"], ([f"`{c}`", n] for c, n in codigos["territorio_cod"].items()))
    lineas += ["### fuente", ""]
    lineas += _tabla(
        ["Código", "Nombre", "Licencia", "Enlace"],
        ([f"`{i}`", f["nombre"], f["licencia"], f"<{f['url']}>"] for i, f in catalogo.get("fuentes", {}).items()),
    )
    citas = sorted({f["cita"] for f in catalogo.get("fuentes", {}).values() if f.get("cita")})
    lineas += [*[f"Cita obligatoria: {c}" for c in citas], ""]
    lineas += ["### sentido", ""]
    lineas += _tabla(["Código", "Significado"], ([f"`{c}`", n] for c, n in codigos["sentido"].items()))
    lineas += ["### tipo_supresion", ""]
    lineas += _tabla(["Código", "Regla"], ([f"`{c}`", n] for c, n in codigos["tipo_supresion"].items()))

    lineas += ["## Cómo cruzar las tablas", ""]
    lineas += _tabla(["De", "A", "Nota"], CRUCES)

    lineas += ["## Otros archivos publicados", ""]
    for nombre, archivo in OTROS_ARCHIVOS.items():
        lineas += [f"### {nombre}", "", archivo["descripcion"], ""]
        lineas += _tabla(["Campo", "Descripción"], ([f"`{c}`", d] for c, d in archivo["campos"].items()))
    lineas += ["### Campos de cada ficha en indicadores.json", ""]
    lineas += _tabla(["Campo", "Descripción"], ([f"`{c}`", d] for c, d in CAMPOS_FICHA.items()))

    lineas += ["## Tablas extraídas de PDF (`data/pdf_csv/`)", "",
               "Están en el repositorio como respaldo verificable; la app no las publica.", ""]
    for nombre, tabla in TABLAS_PDF.items():
        lineas += [f"### {nombre}", "", tabla["descripcion"], ""]
        lineas += _tabla(["Columna", "Descripción"], ([f"`{c}`", d] for c, d in tabla["columnas"].items()))

    fichas = catalogo.get("indicadores", [])
    for dimension, titulo in DIMENSIONES.items():
        propias = [f for f in fichas if f["dimension"] == dimension and f["id"] in diccionario["cobertura"]]
        if not propias:
            continue
        lineas += [f"## Indicadores: {titulo}", ""]
        for ficha in propias:
            lineas += _indicador(ficha, diccionario["cobertura"][ficha["id"]])

    if no_disponibles := catalogo.get("no_disponibles"):
        lineas += ["## No disponible como dato abierto", ""]
        lineas += _tabla(
            ["Qué", "Mensaje", "Alternativa"],
            ([n["nombre"], n["mensaje"], f"[{n['alternativa']}]({n['url']})"] for n in no_disponibles),
        )
    return "\n".join(lineas).rstrip() + "\n"
