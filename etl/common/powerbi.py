"""Cliente de informes Power BI «publicar en web» (los que enlaza SISPRO).

Usa los mismos puntos públicos que el visor. No están documentados: si cambian, el extractor
falla y el sitio conserva el último dato válido.
"""

from __future__ import annotations

import base64
import json
import re
import urllib.parse
import uuid
from collections.abc import Iterator, Sequence

from etl.common.http import Sesion

AGREGADOS = {"suma": 0, "promedio": 1, "distintos": 2, "minimo": 3, "maximo": 4, "conteo": 5}
TAMANO_VENTANA = 30000
MAX_PAGINAS = 40


def clave_de_recurso(url: str) -> str:
    cruda = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)["r"][0]
    return json.loads(base64.b64decode(cruda + "=" * (-len(cruda) % 4)))["k"]


def decodificar(ds: dict) -> Iterator[list]:
    """Decodifica el formato comprimido (DSR) de las respuestas.

    Cada fila puede repetir valores de la anterior (máscara «R»), marcar nulos («Ø») y
    referirse a textos por su posición en «ValueDicts».
    """
    diccionarios = ds.get("ValueDicts", {})
    esquema, anterior = None, None
    for fila in ds["PH"][0].get("DM0", []):
        if "S" in fila:
            esquema = fila["S"]
        compactos = fila.get("C")
        repetidos, nulos = fila.get("R", 0), fila.get("Ø", 0)
        posicion, salida = 0, []
        for i, columna in enumerate(esquema):
            if compactos is None:
                valor = fila.get(columna["N"])
            elif repetidos >> i & 1:
                valor = anterior[i]
            elif nulos >> i & 1:
                valor = None
            else:
                valor = compactos[posicion]
                posicion += 1
                if "DN" in columna and isinstance(valor, int):
                    valor = diccionarios[columna["DN"]][valor]
            salida.append(valor)
        anterior = salida
        yield salida


def _columna(propiedad: str) -> dict:
    return {"Column": {"Expression": {"SourceRef": {"Source": "q"}}, "Property": propiedad}}


def _literal(valor: str | int) -> dict:
    if isinstance(valor, int):
        return {"Literal": {"Value": f"{valor}L"}}
    return {"Literal": {"Value": "'" + valor.replace("'", "''") + "'"}}


def en(propiedad: str, valores: Sequence[str | int]) -> dict:
    """Filtro «propiedad IN (valores)»."""
    return {
        "Condition": {
            "In": {
                "Expressions": [_columna(propiedad)],
                "Values": [[_literal(v)] for v in valores],
            }
        }
    }


def mayor_que(izquierda: str, derecha: str) -> dict:
    """Filtro «izquierda > derecha» entre dos columnas, fila por fila. Un vacío cuenta como cero."""
    return {
        "Condition": {
            "Comparison": {
                "ComparisonKind": 1,
                "Left": _columna(izquierda),
                "Right": _columna(derecha),
            }
        }
    }


class InformePowerBI:
    def __init__(self, sesion: Sesion, url: str, entidad: str = "Query1") -> None:
        self.sesion = sesion
        self.entidad = entidad
        self.clave = clave_de_recurso(url)
        pagina = sesion.texto(url, headers={"User-Agent": "Mozilla/5.0 (compatible; observatorio-etl)"})
        uri = re.search(r"resolvedClusterUri\s*=\s*'([^']+)'", pagina)
        if not uri:
            raise RuntimeError("No se encontró el clúster del informe Power BI")
        partes = urllib.parse.urlparse(uri.group(1)).netloc.split(".")
        partes[0] = partes[0].replace("-redirect", "").replace("global-", "") + "-api"
        self.base = "https://" + ".".join(partes)
        datos = sesion.json(
            f"{self.base}/public/reports/{self.clave}/modelsAndExploration",
            params={"preferReadOnlySession": "true"},
            headers=self._cabeceras(),
        )
        self.modelo = datos["models"][0]

    def _cabeceras(self) -> dict[str, str]:
        return {
            "X-PowerBI-ResourceKey": self.clave,
            "Content-Type": "application/json;charset=UTF-8",
            "Accept": "application/json",
            "ActivityId": str(uuid.uuid4()),
            "RequestId": str(uuid.uuid4()),
        }

    def consultar(
        self,
        grupos: Sequence[str],
        agregados: Sequence[tuple[str, str]] = (),
        filtros: Sequence[dict] = (),
    ) -> list[dict]:
        """Devuelve filas como diccionarios. Los agregados se nombran «funcion_Columna»."""
        seleccion = [{**_columna(g), "Name": f"q.{g}"} for g in grupos]
        seleccion += [
            {
                "Aggregation": {"Expression": _columna(c), "Function": AGREGADOS[f]},
                "Name": f"{f}({c})",
            }
            for f, c in agregados
        ]
        nombres = list(grupos) + [f"{f}_{c}" for f, c in agregados]
        consulta = {
            "Version": 2,
            "From": [{"Name": "q", "Entity": self.entidad, "Type": 0}],
            "Select": seleccion,
        }
        if filtros:
            consulta["Where"] = list(filtros)

        filas: list[dict] = []
        reinicio = None
        for _ in range(MAX_PAGINAS):
            ventana: dict = {"Count": TAMANO_VENTANA}
            if reinicio:
                ventana["RestartTokens"] = reinicio
            comando = {
                "SemanticQueryDataShapeCommand": {
                    "Query": consulta,
                    "Binding": {
                        "Primary": {
                            "Groupings": [{"Projections": list(range(len(seleccion)))}]
                        },
                        "DataReduction": {"DataVolume": 4, "Primary": {"Window": ventana}},
                        "Version": 1,
                    },
                }
            }
            cuerpo = {
                "version": "1.0.0",
                "queries": [{"Query": {"Commands": [comando]}, "QueryId": ""}],
                "cancelQueries": [],
                "modelId": self.modelo["id"],
            }
            respuesta = self.sesion.post(
                f"{self.base}/public/reports/querydata",
                params={"synchronous": "true"},
                data=json.dumps(cuerpo),
                headers=self._cabeceras(),
            )
            # La respuesta viene en UTF-8 aunque no siempre lo declara.
            datos = json.loads(respuesta.content.decode("utf-8-sig"))["results"][0]["result"]["data"]
            ds = datos.get("dsr", {}).get("DS")
            if not ds or "PH" not in ds[0]:
                raise RuntimeError("Power BI respondió sin datos: " + json.dumps(datos)[:400])
            filas.extend(dict(zip(nombres, f, strict=True)) for f in decodificar(ds[0]))
            reinicio = ds[0].get("RT")
            if not reinicio:
                return filas
        raise RuntimeError("Demasiadas páginas en una consulta Power BI")
