"""Cliente HTTP con reintentos, descargas atómicas y consultas SODA (datos.gov.co)."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from etl.config import USER_AGENT

TIEMPO_ESPERA = 180
SOCRATA = "https://www.datos.gov.co"


class Sesion(requests.Session):
    def __init__(self) -> None:
        super().__init__()
        reintentos = Retry(
            total=4,
            backoff_factor=2,
            status_forcelist=(429, 500, 502, 503, 504),
            allowed_methods=("GET", "HEAD", "POST"),
        )
        self.mount("https://", HTTPAdapter(max_retries=reintentos))
        self.mount("http://", HTTPAdapter(max_retries=reintentos))
        self.headers["User-Agent"] = USER_AGENT

    def request(self, method, url, **kwargs):  # type: ignore[override]
        kwargs.setdefault("timeout", TIEMPO_ESPERA)
        respuesta = super().request(method, url, **kwargs)
        respuesta.raise_for_status()
        return respuesta

    def json(self, url: str, **kwargs) -> Any:
        return self.get(url, **kwargs).json()

    def texto(self, url: str, **kwargs) -> str:
        return self.get(url, **kwargs).text

    def descargar(self, url: str, destino: Path) -> Path:
        """Descarga por bloques a un archivo temporal y lo renombra al terminar."""
        destino.parent.mkdir(parents=True, exist_ok=True)
        parcial = destino.with_suffix(destino.suffix + ".part")
        with self.get(url, stream=True) as respuesta, parcial.open("wb") as archivo:
            for bloque in respuesta.iter_content(chunk_size=1 << 20):
                archivo.write(bloque)
        parcial.replace(destino)
        return destino

    # --- datos.gov.co ---------------------------------------------------------------

    def _cabeceras_soda(self) -> dict[str, str]:
        token = os.environ.get("SOCRATA_APP_TOKEN")
        return {"X-App-Token": token} if token else {}

    def soda(self, dataset: str, **parametros: str | int) -> list[dict]:
        """Consulta SoQL. Las claves se pasan sin «$»: select, where, group, order, limit."""
        query = {f"${k}": v for k, v in parametros.items()}
        query.setdefault("$limit", 50000)
        filas = self.json(
            f"{SOCRATA}/resource/{dataset}.json", params=query, headers=self._cabeceras_soda()
        )
        if len(filas) >= int(query["$limit"]):
            raise RuntimeError(f"La consulta a {dataset} llegó al límite de filas; hay que paginar")
        return filas

    def soda_metadatos(self, dataset: str) -> dict:
        return self.json(f"{SOCRATA}/api/views/{dataset}.json", headers=self._cabeceras_soda())
