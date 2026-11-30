"""Genera data/indicadores.json.

Las definiciones de los indicadores de la Res. 256 se leen del PDF oficial de fichas técnicas;
el resto se redacta aquí. Se corre a mano cuando cambia una ficha o se agrega un indicador:

    python -m etl.herramientas.generar_catalogo
"""

from __future__ import annotations

import json
import re

import pdfplumber

from etl.common.almacen import escribir_atomico
from etl.common.catalogo import Catalogo
from etl.common.http import Sesion
from etl.config import Rutas

URL_FICHAS = (
    "https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/"
    "fichas-tecnicas-indicadores-resolucion-0256-2016.pdf"
)
MENOR, MAYOR, NEUTRO = "menor_es_mejor", "mayor_es_mejor", "neutro"
QUIEBRE = {
    "desde": "2025-01",
    "nota": "En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.",
}
# La serie nacional tiene cortes con valores muy alejados del resto (vistos en noviembre de 2026).
ATIPICOS = {
    "res256_p31_cita_medicina_general": "Corte nacional atípico en 2025-09.",
    "res256_p315_recomendaria": "Corte nacional atípico en 2024-09.",
}

# id: (código de ficha, nombre corto, dimensión, unidad publicada, sentido, supresión, extras)
RES256 = {
    "res256_p214_reingreso_15d": ("P.2.14", "Reingreso hospitalario en menos de 15 días", "seguridad_efectividad", "por 1.000 egresos", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p213_reingreso_urgencias_72h": ("P.2.13", "Reingreso a urgencias en menos de 72 horas", "seguridad_efectividad", "%", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p206_caidas_hospitalizacion": ("P.2.6", "Caídas de pacientes en hospitalización", "seguridad_efectividad", "por 1.000 días de estancia", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p207_caidas_urgencias": ("P.2.7", "Caídas de pacientes en urgencias", "seguridad_efectividad", "por 1.000 personas atendidas", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p208_caidas_consulta_externa": ("P.2.8", "Caídas de pacientes en consulta externa", "seguridad_efectividad", "por 1.000 personas atendidas", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p209_caidas_apoyo_diagnostico": ("P.2.9", "Caídas en apoyo diagnóstico y terapéutico", "seguridad_efectividad", "por 1.000 personas atendidas", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p210_eventos_medicamentos_hospitalizacion": ("P.2.10", "Eventos adversos por medicamentos en hospitalización", "seguridad_efectividad", "%", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p211_eventos_medicamentos_urgencias": ("P.2.11", "Eventos adversos por medicamentos en urgencias", "seguridad_efectividad", "%", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p212_ulceras_presion": ("P.2.12", "Úlceras por presión", "seguridad_efectividad", "por 1.000 días de estancia", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p215_cancelacion_cirugia": ("P.2.15", "Cancelación de cirugía programada", "seguridad_efectividad", "%", MENOR, "proporcion", {}),
    "res256_p17_reingreso_ira": ("P.1.7", "Reingreso por infección respiratoria aguda en menores de 5 años", "seguridad_efectividad", "%", MENOR, "proporcion", {"quiebre_serie": QUIEBRE}),
    "res256_p13_cesarea": ("P.1.3", "Partos por cesárea", "seguridad_efectividad", "%", NEUTRO, "proporcion", {}),
    "res256_p14_mortalidad_perinatal": ("P.1.4", "Mortalidad perinatal (por institución que atiende)", "mortalidad", "por 1.000 nacimientos", MENOR, "proporcion", {"notas": "Se asigna a la IPS que atiende, no al municipio de residencia."}),
    "res256_p310_triage2": ("P.3.10", "Espera en urgencias para pacientes Triage II", "seguridad_efectividad", "minutos", MENOR, "promedio", {}),
    "res256_p31_cita_medicina_general": ("P.3.1", "Espera para cita de medicina general", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p32_cita_odontologia": ("P.3.2", "Espera para cita de odontología general", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p33_cita_medicina_interna": ("P.3.3", "Espera para cita de medicina interna", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p34_cita_pediatria": ("P.3.4", "Espera para cita de pediatría", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p35_cita_ginecologia": ("P.3.5", "Espera para cita de ginecología", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p36_cita_obstetricia": ("P.3.6", "Espera para cita de obstetricia", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p37_cita_cirugia_general": ("P.3.7", "Espera para cita de cirugía general", "seguridad_efectividad", "días", MENOR, "promedio", {}),
    "res256_p314_satisfaccion": ("P.3.14", "Satisfacción global con la IPS", "percepcion_experiencia", "%", MAYOR, "proporcion", {}),
    "res256_p315_recomendaria": ("P.3.15", "Usuarios que recomendarían su IPS", "percepcion_experiencia", "%", MAYOR, "proporcion", {}),
    "res256_p314_satisfaccion_transporte": ("P.3.14", "Satisfacción global con el transporte especial de pacientes", "urgencias_traslados", "%", MAYOR, "proporcion", {"notas": "Solo las sedes de transporte especial que reportan, cruzadas por código con el REPS vigente. En Medellín son pocas."}),
    "res256_d13_mortalidad_infantil": ("D.1.3", "Mortalidad infantil (menores de 1 año)", "mortalidad", "por 1.000 nacidos vivos", MENOR, "proporcion", {"notas": "SISPRO no documenta la ventana de cálculo de cada corte trimestral."}),
    "res256_d12_mortalidad_materna": ("D.1.2", "Razón de mortalidad materna (país, SISPRO)", "mortalidad", "por 100.000 nacidos vivos", MENOR, "proporcion", {}),
}

NOTA_AGREGADO = " Los totales territoriales son suma de numeradores sobre suma de denominadores reportados."
NOTA_EXCLUSION = (
    " Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador,"
    " porque no son posibles; cada cifra indica cuántos se excluyeron."
)
# El Ministerio los calcula por territorio: no hay reportes de prestadores que revisar.
CALCULADOS_POR_EL_MINISTERIO = ("res256_d12_mortalidad_materna", "res256_d13_mortalidad_infantil")


def propio(nombre, dimension, fuente, unidad, sentido, supresion, definicion, numerador=None,
           denominador=None, formula=None, **extras):
    return {
        "nombre": nombre, "dimension": dimension, "fuente": fuente, "unidad": unidad,
        "sentido": sentido, "tipo_supresion": supresion, "definicion": definicion,
        "formula": formula, "numerador": numerador, "denominador": denominador,
        "ficha_codigo": None, **extras,
    }


GOBANT = "gobant_materna"
DANE = "dane_eevv"
SNS = "supersalud_reclamos"
APH = "medata_aph"
REPS = "reps_datos_abiertos"
ENC = "minsalud_pdf"
NOTA_BDUA = "El denominador es la foto más reciente de la BDUA, posterior al semestre de los reclamos."
ALCANCE_RECLAMOS = "Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas."
# Una tasa sin ajuste por edad no permite decir que un territorio esté mejor que otro.
NOTA_BRUTA = "Sin ajuste por edad: una población más envejecida tiene tasas más altas sin que eso diga nada de la atención."

OTROS = {
    "mortalidad_materna": propio(
        "Razón de mortalidad materna (Gobernación de Antioquia)", "mortalidad", GOBANT,
        "por 100.000 nacidos vivos", MENOR, "proporcion",
        "Muertes maternas por cada 100.000 nacidos vivos, por año y acumulado de tres años.",
        "Muertes maternas", "Nacidos vivos", "numerador / denominador × 100.000",
        notas="Con menos de 5 muertes el año se oculta y solo se muestra el acumulado de tres años.",
    ),
    "mortalidad_general_defunciones": propio(
        "Defunciones no fetales", "mortalidad", DANE, "defunciones", NEUTRO, "conteo",
        "Defunciones no fetales por municipio o departamento de residencia.", "Defunciones",
        notas="Las cifras preliminares cubren solo parte del año.",
    ),
    "mortalidad_gran_causa_defunciones": propio(
        "Defunciones por grandes causas (lista OPS 6/67)", "mortalidad", DANE, "defunciones",
        NEUTRO, "conteo", "Defunciones por grupo de la lista 6/67 de la OPS, según residencia.",
        "Defunciones del grupo", desgloses=["categoria"],
    ),
    "mortalidad_general_tasa": propio(
        "Tasa bruta de mortalidad general", "mortalidad", DANE, "por 100.000 habitantes", NEUTRO,
        "proporcion", "Defunciones de residentes por cada 100.000 habitantes. Tasa bruta, no ajustada por edad.",
        "Defunciones del año (DANE, definitivas)", "Población proyectada (DANE)",
        "numerador / denominador × 100.000",
        notas="Calculada por el observatorio. No se calcula para años parciales. " + NOTA_BRUTA,
    ),
    "mortalidad_gran_causa_tasa": propio(
        "Tasa bruta de mortalidad por grandes causas", "mortalidad", DANE, "por 100.000 habitantes",
        NEUTRO, "proporcion", "Defunciones de cada grupo 6/67 por cada 100.000 habitantes, sin ajuste por edad.",
        "Defunciones del grupo (DANE, definitivas)", "Población proyectada (DANE)",
        "numerador / denominador × 100.000",
        notas="Calculada por el observatorio. No se calcula para años parciales. " + NOTA_BRUTA,
    ),
    "defunciones_en_institucion_pct": propio(
        "Defunciones ocurridas en institución de salud", "mortalidad", DANE, "%", NEUTRO,
        "proporcion", "Porcentaje de defunciones no fetales ocurridas en hospital, clínica o centro de salud, por lugar de ocurrencia.",
        "Defunciones en hospital, clínica, centro o puesto de salud", "Total de defunciones (incluye sitio sin información)",
        "numerador / denominador × 100", notas="El DANE no lo publica por municipio en sus cuadros.",
    ),
    "mortalidad_general_comuna": propio(
        "Mortalidad general por comuna y corregimiento", "mortalidad", "gis_comunas",
        "por 100.000 habitantes", NEUTRO, "conteo",
        "Tasa de mortalidad general por comuna de residencia, publicada por la Alcaldía de Medellín.",
        "Defunciones de residentes de la comuna", "Población de la comuna (la capa no la publica)",
        "Tasa publicada: defunciones ÷ población de la comuna × 100.000",
        desgloses=["territorio_cod"], notas="Serie detenida en 2022. La capa no declara ajuste por edad: se lee como tasa bruta.",
    ),
    "poblacion": propio(
        "Población proyectada", "contexto", "dane_poblacion", "habitantes", NEUTRO, "ninguna",
        "Proyección de población del DANE (CNPV 2018).",
        formula="Proyección publicada por el DANE, área total",
    ),
    "afiliados_bdua": propio(
        "Afiliados al sistema de salud (BDUA)", "contexto", "adres_bdua", "afiliados", NEUTRO,
        "conteo", "Afiliados contributivos y subsidiados registrados en la BDUA por municipio de afiliación.",
    ),
    "reclamos_tasa_oficial": propio(
        "Tasa oficial de reclamos en salud", "percepcion_experiencia", SNS,
        "reclamos por 10.000 afiliados (acumulado del año)", MENOR, "proporcion",
        "Tasa publicada por la Supersalud en su informe mensual.", "Reclamos en salud del año corrido",
        "Promedio de afiliados del año corrido", "numerador / denominador × 10.000",
        notas="Excluye EPS indígenas. Acumulada, sin anualizar.",
    ),
    "reps_prestadores_ips": propio("IPS habilitadas (prestadores)", "oferta", REPS, "prestadores", NEUTRO, "ninguna", "Prestadores de tipo IPS con al menos una sede habilitada."),
    "reps_sedes_ips": propio("Sedes de IPS habilitadas", "oferta", REPS, "sedes", NEUTRO, "ninguna", "Sedes habilitadas de prestadores de tipo IPS."),
    "reps_prestadores_transporte": propio("Prestadores de transporte especial de pacientes", "oferta", REPS, "prestadores", NEUTRO, "ninguna", "Prestadores habilitados como transporte especial de pacientes."),
    "reps_sedes_transporte": propio("Sedes de transporte especial de pacientes", "oferta", REPS, "sedes", NEUTRO, "ninguna", "Sedes habilitadas de transporte especial de pacientes."),
    "capacidad_instalada": propio("Capacidad instalada por tipo", "oferta", REPS, "unidades", NEUTRO, "ninguna", "Capacidad instalada declarada en el REPS, por grupo y descripción.", notas="Corte de 2022."),
    "camas_total": propio("Camas declaradas", "oferta", REPS, "camas", NEUTRO, "ninguna", "Suma de las capacidades del grupo CAMAS del REPS.", notas="Corte de 2022."),
    "camas_cuidado_intensivo": propio("Camas de cuidado intensivo", "oferta", REPS, "camas", NEUTRO, "ninguna", "Capacidades del grupo CAMAS cuya descripción indica cuidado intensivo (adulto, pediátrico, neonatal y quemados).", notas="Corte de 2022."),
    "ambulancias": propio("Ambulancias declaradas", "oferta", REPS, "ambulancias", NEUTRO, "ninguna", "Ambulancias básicas y medicalizadas declaradas en el REPS.", notas="Corte de 2022."),
    "aph_registros": propio("Registros de atención prehospitalaria", "urgencias_traslados", APH, "registros", NEUTRO, "conteo", "Registros de atención de urgencias en el sitio del evento, sin los marcados como duplicados.", notas="Serie 2018–2022 con meses faltantes y un salto en 2022; no es comparable entre años."),
    "aph_registros_naturaleza": propio("Atención prehospitalaria por naturaleza del evento", "urgencias_traslados", APH, "registros", NEUTRO, "conteo", "Registros por naturaleza del evento.", desgloses=["categoria"]),
    "aph_registros_finalizacion": propio("Atención prehospitalaria por finalización", "urgencias_traslados", APH, "registros", NEUTRO, "conteo", "Registros por forma de finalización. Los valores vacíos o mal cargados se agrupan.", desgloses=["categoria"]),
    "aph_registros_comuna": propio("Atención prehospitalaria por comuna del evento", "urgencias_traslados", APH, "registros", NEUTRO, "conteo", "Registros por comuna o corregimiento.", desgloses=["territorio_cod"]),
    "aph_meses_con_datos": propio("Meses con datos de atención prehospitalaria", "urgencias_traslados", APH, "meses", NEUTRO, "ninguna", "Meses del año con al menos un registro."),
    "encuesta_eps_experiencia_global": propio("Experiencia global con la EPS (encuesta nacional)", "percepcion_experiencia", ENC, "%", NEUTRO, "ninguna", "Distribución de respuestas sobre la experiencia global con la EPS en los últimos seis meses.", "Usuarios que eligieron cada respuesta", "Usuarios encuestados de la EPS", "Porcentaje publicado en el informe (el informe no entrega los conteos)", notas="Es sobre EPS, no sobre IPS; sin desagregación para Medellín ni Antioquia."),
    "encuesta_eps_recomendaria": propio("Usuarios que recomendarían su EPS (encuesta nacional)", "percepcion_experiencia", ENC, "%", MAYOR, "ninguna", "Porcentaje que sí recomendaría su EPS.", "Usuarios que sí recomendarían su EPS", "Usuarios encuestados de la EPS", "Porcentaje publicado en el informe (el informe no entrega los conteos)", notas="Es sobre EPS, no sobre IPS; sin desagregación para Medellín ni Antioquia."),
}

# Reclamos: conteo desde la base semestral y su tasa por 10.000 afiliados.
for sufijo, nombre, desgloses in (
    ("eps_total", "Reclamos contra EPS", []),
    ("por_eps", "Reclamos por EPS", ["eps_codigo"]),
    ("por_macromotivo", "Reclamos por macromotivo", ["categoria"]),
    ("por_motivo", "Reclamos por motivo general", ["categoria"]),
    ("eps_macromotivo", "Reclamos por EPS y macromotivo", ["categoria", "eps_codigo"]),
):
    OTROS[f"reclamos_{sufijo}"] = propio(
        nombre, "percepcion_experiencia", SNS, "reclamos", NEUTRO, "conteo",
        f"{nombre} radicados ante la Supersalud en el semestre. {ALCANCE_RECLAMOS}",
        "Reclamos en salud", desgloses=desgloses,
    )
    OTROS[f"reclamos_{sufijo}_tasa"] = propio(
        f"{nombre}: tasa por 10.000 afiliados", "percepcion_experiencia", SNS,
        "reclamos por 10.000 afiliados (semestre)", MENOR, "proporcion",
        f"{nombre} del semestre por cada 10.000 afiliados. {ALCANCE_RECLAMOS}",
        "Reclamos en salud del semestre", "Afiliados BDUA", "numerador / denominador × 10.000",
        notas=NOTA_BDUA + " No se calcula con menos de 1.000 afiliados.",
    )

FUENTES = {
    "sispro_res256": {"nombre": "SISPRO, Ministerio de Salud: indicadores de la Resolución 256 de 2016", "url": "https://rssvr2.sispro.gov.co/IndicadoresMOCA/Resolucion256-2016.aspx", "licencia": "No declarada en la página de consulta"},
    "gobant_materna": {"nombre": "Gobernación de Antioquia: mortalidad materna", "url": "https://www.datos.gov.co/d/22wy-39ih", "licencia": "CC BY-SA 4.0"},
    "dane_eevv": {"nombre": "DANE: Estadísticas Vitales", "url": "https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones", "licencia": "Uso con cita; redistribución pendiente de confirmación escrita", "cita": "Fuente: Departamento Administrativo Nacional de Estadística: www.dane.gov.co"},
    "dane_poblacion": {"nombre": "DANE: proyecciones de población", "url": "https://www.dane.gov.co/index.php/estadisticas-por-tema/demografia-y-poblacion/proyecciones-de-poblacion", "licencia": "Uso con cita", "cita": "Fuente: Departamento Administrativo Nacional de Estadística: www.dane.gov.co"},
    "supersalud_reclamos": {"nombre": "Superintendencia Nacional de Salud: reclamos en salud", "url": "https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas", "licencia": "CC BY 4.0 (base de reclamos)"},
    "adres_bdua": {"nombre": "ADRES: Base de Datos Única de Afiliados", "url": "https://www.datos.gov.co/d/tq4m-hmg2", "licencia": "CC BY-SA 4.0"},
    "reps_datos_abiertos": {"nombre": "Ministerio de Salud: REPS en datos abiertos", "url": "https://www.datos.gov.co/d/c36g-9fc2", "licencia": "CC BY-SA 4.0"},
    "gis_comunas": {"nombre": "Alcaldía de Medellín: servidor de mapas", "url": "https://www.medellin.gov.co/servidormapas/rest/services/salud_protec_soc/VC_Datos_Enfermedades/MapServer", "licencia": "Créditos a Secretaría de Salud y Planeación; sin licencia explícita"},
    "medata_aph": {"nombre": "MEData: atención de urgencias en el sitio del evento", "url": "https://medata.app.medellin.gov.co", "licencia": "CC BY-SA 4.0"},
    "minsalud_pdf": {"nombre": "Ministerio de Salud: informes en PDF", "url": "https://www.minsalud.gov.co", "licencia": "Sin aviso en los documentos"},
}

NO_DISPONIBLES = [
    {"id": "crue", "dimension": "urgencias_traslados", "nombre": "CRUE Medellín: regulación y traslados", "mensaje": "No disponible como dato abierto", "alternativa": "Notas de prensa de la Alcaldía", "url": "https://www.medellin.gov.co/es/sala-de-prensa/noticias/accidentes-de-transito-son-la-principal-causa-de-atencion-de-emergencias-en-medellin-con-1-188-casos-solo-en-enero/"},
    {"id": "aph_reciente", "dimension": "urgencias_traslados", "nombre": "Atención prehospitalaria posterior a 2022", "mensaje": "No disponible como dato abierto", "alternativa": "Análisis de situación de salud de emergencias, 2005–2020 (PDF)", "url": "https://www.medellin.gov.co/es/wp-content/uploads/2023/06/emergencias-y-desastres.pdf"},
    {"id": "reps_servicios", "dimension": "oferta", "nombre": "Servicios habilitados de urgencias, hospitalización y UCI", "mensaje": "No disponible como dato abierto", "alternativa": "Consulta en el portal del REPS", "url": "https://prestadores.minsalud.gov.co/habilitacion/"},
    {"id": "defunciones_institucion_medellin", "dimension": "mortalidad", "nombre": "Porcentaje de defunciones en institución de salud en Medellín", "mensaje": "No disponible en los cuadros públicos", "alternativa": "Microdatos del DANE (descarga manual)", "url": "https://microdatos.dane.gov.co/index.php/catalog/915"},
    {"id": "mortalidad_perinatal_residencia", "dimension": "mortalidad", "nombre": "Mortalidad perinatal por municipio de residencia", "mensaje": "No disponible como indicador publicado", "alternativa": "Libro de indicadores de la Secretaría de Salud (PDF)", "url": "https://www.medellin.gov.co/es/wp-content/uploads/2026/02/Libro-de-indicadores-SSM-2.pdf"},
    {"id": "encuesta_medellin", "dimension": "percepcion_experiencia", "nombre": "Encuesta de satisfacción para Medellín", "mensaje": "No disponible: la muestra no desagrega por municipio", "alternativa": "Informe nacional de la encuesta (PDF)", "url": "https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/informe-encuesta-satisfaccion-2025.pdf"},
    {"id": "ranking_ips", "dimension": "percepcion_experiencia", "nombre": "Ranking de IPS 2025 por institución", "mensaje": "No disponible como dato abierto: el informe no lista las IPS y el tablero no entregó valores de 2025 por institución", "alternativa": "Tablero e informe del Ministerio de Salud", "url": "https://minsalud.gov.co/salud/prestacion-servicios/Paginas/ranking-ips.aspx"},
]

AVISOS = [
    "Los indicadores de la Resolución 256 de 2016 son autorreportados por las IPS.",
    "Esta aplicación no es un ranking oficial.",
    "Las celdas con entre 1 y 4 personas o eventos se ocultan.",
]


def leer_fichas(ruta_pdf) -> dict[str, dict]:
    """código -> definición, fórmula, numerador, denominador, unidad, periodicidad y página."""
    fichas: dict[str, dict] = {}
    with pdfplumber.open(ruta_pdf) as pdf:
        for numero, pagina in enumerate(pdf.pages, 1):
            tablas = pagina.extract_tables()
            if not tablas:
                continue
            celdas = [" ".join((c or "").split()) for fila in tablas[0] for c in fila if c]
            codigo = next((m.group(1) for c in celdas if (m := re.match(r"Código:\s*([DEP]\.\d\.\d+)", c))), None)
            if not codigo:
                continue

            def despues_de(etiqueta, celdas=celdas):
                for i, c in enumerate(celdas):
                    if c == etiqueta and i + 1 < len(celdas):
                        return celdas[i + 1]
                return None

            def con_prefijo(prefijo, celdas=celdas):
                for c in celdas:
                    if c.startswith(prefijo):
                        return c[len(prefijo):].strip().rstrip(",;") or None
                return None

            fichas[codigo] = {
                "pagina": numero,
                "definicion": despues_de("Definición:"),
                "formula": despues_de("Forma de Cálculo:"),
                "numerador": con_prefijo("Numerador:"),
                "denominador": con_prefijo("Denominador:"),
                "unidad_ficha": con_prefijo("Unidad de medida:"),
                "periodicidad_ficha": con_prefijo("Periodicidad:"),
            }
    return fichas


def construir(fichas: dict[str, dict]) -> dict:
    indicadores = []
    for indicador, (codigo, nombre, dimension, unidad, sentido, supresion, extras) in RES256.items():
        ficha = dict(fichas[codigo])
        pagina = ficha.pop("pagina")
        faltan = [k for k in ("definicion", "numerador", "denominador") if not ficha[k]]
        if faltan:
            raise ValueError(f"La ficha {codigo} no entregó: {faltan}")
        notas = " ".join(n for n in (extras.get("notas"), ATIPICOS.get(indicador)) if n)
        if indicador != "res256_d12_mortalidad_materna":
            notas = (notas + NOTA_AGREGADO).strip()
        excluye = supresion == "proporcion" and indicador not in CALCULADOS_POR_EL_MINISTERIO
        if excluye:
            notas += NOTA_EXCLUSION
        indicadores.append(
            {
                "id": indicador, "nombre": nombre, "dimension": dimension,
                "fuente": "sispro_res256", "unidad": unidad, "sentido": sentido,
                "tipo_supresion": supresion, "ficha_codigo": codigo, **ficha, **extras,
                "notas": notas, "enlace_ficha": f"{URL_FICHAS}#page={pagina}",
                "ficha_oficial": True, "excluye_imposibles": excluye,
                # El total de Medellín es la suma de las IPS: una sola oculta se deduciría.
                "desgloses": ["ips_codigo_habilitacion"],
            }
        )
    for indicador, datos in OTROS.items():
        # Estas cifras no tienen ficha técnica oficial: el enlace lleva a la fuente.
        indicadores.append(
            {
                "id": indicador,
                **datos,
                "numerador": datos["numerador"] or f"Número de {datos['unidad']}",
                "denominador": datos["denominador"] or "No aplica",
                "formula": datos["formula"] or "Conteo directo a partir de la fuente",
                "enlace_ficha": FUENTES[datos["fuente"]]["url"],
                "ficha_oficial": False,
            }
        )
    return {"avisos": AVISOS, "fuentes": FUENTES, "indicadores": indicadores,
            "no_disponibles": NO_DISPONIBLES}


def main() -> None:
    rutas = Rutas()
    pdf = Sesion().descargar(URL_FICHAS, rutas.tmp / "fichas_res256.pdf")
    contenido = construir(leer_fichas(pdf))
    Catalogo(contenido)  # valida
    escribir_atomico(rutas.catalogo, json.dumps(contenido, ensure_ascii=False, indent=2) + "\n")
    pdf.unlink()
    print(f"{len(contenido['indicadores'])} indicadores en {rutas.catalogo}")


if __name__ == "__main__":
    main()
