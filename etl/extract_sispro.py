"""Indicadores de la Resolución 256 de 2016 (SISPRO MOCA, informes Power BI).

Agrega numerador y denominador reportados para Medellín, Antioquia y Colombia, y detalla las
instituciones de Medellín en los últimos periodos. Los totales incluyen a todos los que
reportan; el detalle con nombre se limita a instituciones confirmadas en el REPS.

En las proporciones, un reporte (la suma de un prestador en un periodo) con numerador mayor
que el denominador no es posible: se excluye de los totales y del detalle, y se cuenta.
"""

from __future__ import annotations

import html
import re

import polars as pl

from etl.common.contexto import Contexto
from etl.common.periodos import periodo_sispro
from etl.common.powerbi import InformePowerBI, en, mayor_que
from etl.common.reps import CLASES, SEDES, prestadores_institucionales
from etl.config import ANTIOQUIA, COLOMBIA, MEDELLIN

FUENTE = "sispro_res256"
PAGINA = "https://rssvr2.sispro.gov.co/IndicadoresMOCA/Resolucion256-2016.aspx"
PRIMER_PERIODO = "2021-01"
PRIMER_PERIODO_MORTALIDAD = "2014-01"  # series largas para la página de mortalidad
PERIODOS_IPS = 8  # cortes recientes con detalle por IPS

DOMINIOS = {"1": "Efectividad", "2": "Experiencia", "3": "Riesgo", "4": "Seguridad"}

# informe -> {id SISPRO: id del catálogo}
INDICADORES_IPS: dict[tuple[str, str], dict[int, str]] = {
    ("Seguridad", "IPS"): {
        8806: "res256_p214_reingreso_15d",
        8805: "res256_p213_reingreso_urgencias_72h",
        8704: "res256_p206_caidas_hospitalizacion",
        8705: "res256_p207_caidas_urgencias",
        8706: "res256_p208_caidas_consulta_externa",
        8708: "res256_p209_caidas_apoyo_diagnostico",
        8709: "res256_p210_eventos_medicamentos_hospitalizacion",
        8710: "res256_p211_eventos_medicamentos_urgencias",
        8711: "res256_p212_ulceras_presion",
        8758: "res256_p215_cancelacion_cirugia",
    },
    ("Efectividad", "IPS"): {
        8804: "res256_p17_reingreso_ira",
        8809: "res256_p13_cesarea",
        8810: "res256_p14_mortalidad_perinatal",
    },
    ("Experiencia", "IPS"): {
        8725: "res256_p310_triage2",
        8712: "res256_p31_cita_medicina_general",
        8759: "res256_p32_cita_odontologia",
        8740: "res256_p33_cita_medicina_interna",
        8760: "res256_p34_cita_pediatria",
        8761: "res256_p35_cita_ginecologia",
        8762: "res256_p36_cita_obstetricia",
        8763: "res256_p37_cita_cirugia_general",
        8741: "res256_p314_satisfaccion",
        8766: "res256_p315_recomendaria",
    },
}
# Indicadores calculados por el Ministerio para entidades territoriales.
INFANTIL = (8720, "res256_d13_mortalidad_infantil", (MEDELLIN, ANTIOQUIA, COLOMBIA))
MATERNA = (6249, "res256_d12_mortalidad_materna", (COLOMBIA,))  # Medellín y Antioquia: Gobernación
SATISFACCION_TRANSPORTE = (8741, "res256_p314_satisfaccion_transporte")

FILTRO_TERRITORIO = {
    MEDELLIN: [en("CodMunicipio", [MEDELLIN])],
    ANTIOQUIA: [en("CodDepto", [ANTIOQUIA])],
    COLOMBIA: [],
}
SUMAS = (("suma", "Numerador"), ("suma", "Denominador"))
IMPOSIBLE = mayor_que("Numerador", "Denominador")
LOTE_PRESTADORES = 500  # códigos por consulta


def enlaces(pagina: str) -> dict[tuple[str, str], str]:
    """(dominio, actor) -> URL del informe, leídos de las listas desplegables de la página."""
    salida = {}
    for numero, interior in re.findall(
        r'<select[^>]*id="MainContent_cmbReportes(\d)"[^>]*>(.*?)</select>', pagina, re.S
    ):
        for url, etiqueta in re.findall(
            r'<option[^>]*value="(https://app\.powerbi[^"]+)"[^>]*>(.*?)</option>', interior, re.S
        ):
            actor = html.unescape(etiqueta).split(".")[-1].strip()
            salida[(DOMINIOS[numero], actor)] = html.unescape(url)
    return salida


def calcular(numerador: float | None, denominador: float | None, factor: float) -> float | None:
    if numerador is None or not denominador:
        return None
    return numerador / denominador * factor


def _numero(valor: object) -> float | None:
    return None if valor is None else float(valor)


def serie(filas: list[dict], desde: str = PRIMER_PERIODO) -> list[tuple[str, str, dict]]:
    """Ordena por fecha de corte y verifica que no haya dos filas para el mismo corte."""
    salida: dict[str, tuple[str, str, dict]] = {}
    for fila in filas:
        periodo, corte = periodo_sispro(fila["Periodo"])
        if corte < desde:
            continue
        if corte in salida:
            raise ValueError(f"Dos códigos de periodo o factores distintos para el corte {corte}")
        salida[corte] = (periodo, corte, fila)
    return [salida[c] for c in sorted(salida)]


def es_imposible(numerador: float | None, denominador: float | None) -> bool:
    """La misma regla del filtro IMPOSIBLE: un valor vacío cuenta como cero."""
    return (numerador or 0) > (denominador or 0)


def reportes_imposibles(informe, filtros: list[dict]) -> dict[str, dict]:
    """periodo -> sumas y número de los prestadores cuyo reporte del periodo es imposible.

    SISPRO puede traer varias filas de un prestador en un periodo (por ejemplo, una con el
    numerador y otra con el denominador), así que la regla se aplica a su suma. Una suma solo
    puede ser imposible si alguna fila lo es: basta revisar a esos prestadores.
    """
    candidatas = informe.consultar(
        ["Periodo", "CodIPS"], [("conteo", "CodIPS")], [*filtros, IMPOSIBLE]
    )
    pares = {(f["Periodo"], f["CodIPS"]) for f in candidatas}
    if any(codigo is None for _, codigo in pares):
        raise ValueError("Hay filas sin código de prestador: no se puede aplicar la exclusión")
    periodos = sorted({p for p, _ in pares}, key=str)
    codigos = sorted({c for _, c in pares}, key=str)
    salida: dict[str, dict] = {}
    for inicio in range(0, len(codigos), LOTE_PRESTADORES):
        lote = codigos[inicio : inicio + LOTE_PRESTADORES]
        sumas = informe.consultar(
            ["Periodo", "CodIPS"], SUMAS, [*filtros, en("Periodo", periodos), en("CodIPS", lote)]
        )
        for f in sumas:
            num, den = _numero(f["suma_Numerador"]), _numero(f["suma_Denominador"])
            if (f["Periodo"], f["CodIPS"]) in pares and es_imposible(num, den):
                fuera = salida.setdefault(
                    f["Periodo"], {"numerador": 0.0, "denominador": 0.0, "reportes": 0}
                )
                fuera["numerador"] += num or 0
                fuera["denominador"] += den or 0
                fuera["reportes"] += 1
    return salida


def descontar(total: dict, fuera: dict | None) -> tuple[float | None, float | None, int]:
    """(numerador, denominador, reportes excluidos) de un periodo sin los reportes imposibles."""
    num, den = _numero(total["suma_Numerador"]), _numero(total["suma_Denominador"])
    if fuera is None:
        return num, den, 0
    num, den = (num or 0) - fuera["numerador"], (den or 0) - fuera["denominador"]
    if num < 0 or den < 0:
        raise ValueError("Los reportes excluidos suman más que el total: las consultas no cuadran")
    return num, den, fuera["reportes"]


def excluye_imposibles(ctx: Contexto, indicador: str) -> bool:
    return bool(ctx.catalogo[indicador].get("excluye_imposibles"))


def totales(ctx: Contexto, informe, salida, indicador: str, territorio: str, filtros: list[dict],
            por_prestador: bool, desde: str = PRIMER_PERIODO) -> int:
    """Agrega la serie de un territorio y devuelve cuántos periodos llegaron."""
    excluye = excluye_imposibles(ctx, indicador)
    agregados = list(SUMAS) + ([("distintos", "CodIPS")] if por_prestador else [])
    periodos = serie(informe.consultar(["Periodo", "Factor"], agregados, filtros), desde)
    fuera = reportes_imposibles(informe, filtros) if excluye and periodos else {}
    for periodo, corte, f in periodos:
        num, den, excluidos = descontar(f, fuera.get(f["Periodo"]))
        salida.agregar(
            indicador, territorio, periodo, corte,
            valor=calcular(num, den, float(f["Factor"])), numerador=num, denominador=den,
            n_reportantes=f["distintos_CodIPS"] - excluidos if por_prestador else None,
            n_excluidos=excluidos if excluye else None,
        )
    return len(periodos)


def _territorios(ctx: Contexto, informe, salida, sispro_id: int, indicador: str, territorios,
                 por_prestador: bool, desde: str = PRIMER_PERIODO) -> None:
    for territorio in territorios:
        filtros = [en("IndicadorID", [sispro_id]), *FILTRO_TERRITORIO[territorio]]
        if not totales(ctx, informe, salida, indicador, territorio, filtros, por_prestador, desde):
            ctx.avisos.append(f"{indicador}: sin datos para {territorio}")


def es_institucion(codigo_sede: str, instituciones: set[str]) -> bool:
    """Los 10 primeros dígitos del código de sede identifican al prestador."""
    return codigo_sede[:10] in instituciones


def detalle_ips(ctx: Contexto, informe, salida, sispro_id: int, indicador: str,
                instituciones: set[str]) -> None:
    excluye = excluye_imposibles(ctx, indicador)
    base = [en("IndicadorID", [sispro_id]), *FILTRO_TERRITORIO[MEDELLIN]]
    disponibles = informe.consultar(["Periodo"], [("conteo", "CodIPS")], base)
    recientes = sorted(disponibles, key=lambda f: periodo_sispro(f["Periodo"])[1])[-PERIODOS_IPS:]
    if not recientes:
        return
    filas = informe.consultar(
        ["Periodo", "CodIPS", "IPS", "Factor"], SUMAS,
        [*base, en("Periodo", [f["Periodo"] for f in recientes])],
    )
    for f in filas:
        num, den = _numero(f["suma_Numerador"]), _numero(f["suma_Denominador"])
        excluido = excluye and es_imposible(num, den)
        if not den and not excluido:  # sin denominador no hay indicador
            continue
        periodo, corte = periodo_sispro(f["Periodo"])
        codigo = str(f["CodIPS"]).strip().zfill(12)
        if not es_institucion(codigo, instituciones):  # personas naturales o sin confirmar
            continue
        nombre = re.sub(r"^\d+\s*-\s*", "", str(f["IPS"])).strip()
        if excluido:  # la fila queda para no confundirla con un periodo sin reporte
            num = den = None
        salida.agregar(
            indicador, MEDELLIN, periodo, corte,
            valor=calcular(num, den, float(f["Factor"])), numerador=num, denominador=den,
            ips_codigo=codigo, ips_nombre=nombre,
            n_excluidos=int(excluido) if excluye else None,
        )


def codigos_transporte(ctx: Contexto) -> dict[str, list[str]]:
    """Sedes de transporte especial del REPS vigente, por territorio."""
    filas = ctx.sesion.soda(
        SEDES,
        select="codigohabilitacionsede, municipiosede",
        where=f"claseprestador='{CLASES['transporte']}'",
    )
    sedes = [(f["codigohabilitacionsede"].zfill(12), f["municipiosede"]) for f in filas]
    return {
        MEDELLIN: sorted({c for c, m in sedes if m == MEDELLIN}),
        ANTIOQUIA: sorted({c for c, m in sedes if m.startswith(ANTIOQUIA)}),
        COLOMBIA: sorted({c for c, _ in sedes}),
    }


def _satisfaccion_transporte(ctx: Contexto, informe, salida) -> None:
    """Satisfacción de las sedes de transporte especial, en los tres territorios."""
    sispro_id, indicador = SATISFACCION_TRANSPORTE
    for territorio, codigos in codigos_transporte(ctx).items():
        if not codigos:
            raise RuntimeError(f"El REPS no devolvió sedes de transporte para {territorio}")
        filtros = [en("IndicadorID", [sispro_id]), en("CodIPS", codigos)]
        totales(ctx, informe, salida, indicador, territorio, filtros, True)


def extraer(ctx: Contexto) -> pl.DataFrame:
    disponibles = enlaces(ctx.sesion.texto(PAGINA))
    necesarios = [*INDICADORES_IPS, ("Efectividad", "DTS")]
    faltan = [k for k in necesarios if k not in disponibles]
    if faltan:
        raise RuntimeError(f"La página de SISPRO ya no enlaza estos informes: {faltan}")

    salida = ctx.constructor(FUENTE, PAGINA)
    instituciones = prestadores_institucionales(ctx.sesion)
    for clave, indicadores in INDICADORES_IPS.items():
        informe = InformePowerBI(ctx.sesion, disponibles[clave])
        ctx.meta[" / ".join(clave)] = informe.modelo.get("LastRefreshTime")
        for sispro_id, indicador in indicadores.items():
            _territorios(ctx, informe, salida, sispro_id, indicador,
                         (MEDELLIN, ANTIOQUIA, COLOMBIA), True)
            detalle_ips(ctx, informe, salida, sispro_id, indicador, instituciones)

        if clave == ("Experiencia", "IPS"):
            _satisfaccion_transporte(ctx, informe, salida)

    informe = InformePowerBI(ctx.sesion, disponibles[("Efectividad", "DTS")])
    ctx.meta["Efectividad / DTS"] = informe.modelo.get("LastRefreshTime")
    for sispro_id, indicador, territorios in (INFANTIL, MATERNA):
        _territorios(ctx, informe, salida, sispro_id, indicador, territorios, False,
                     PRIMER_PERIODO_MORTALIDAD)
    return salida.tabla()
