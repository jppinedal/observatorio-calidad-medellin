# ETL

Descarga las fuentes abiertas descritas en [`docs/data-inventory.md`](../docs/data-inventory.md),
publica solo agregados y deja archivos estáticos en `public/data/`.

## Correr

Requiere Python 3.12.

```powershell
py -3.12 -m venv .venv
```

```powershell
.venv\Scripts\python.exe -m pip install -r etl/requirements.txt
```

```powershell
.venv\Scripts\python.exe -m etl.run
```

```powershell
.venv\Scripts\python.exe -m pytest
```

| Opción de `etl.run` | Efecto |
|---|---|
| `--solo dane_eevv gis_comunas` | Extrae solo esas fuentes y publica con las demás en caché |
| `--sin-extraer` | Publica a partir de la caché |
| `--estricto` | Termina con error si alguna fuente falla |

`SOCRATA_APP_TOKEN` (variable de entorno o secreto de GitHub) es opcional; sube el límite de
consultas de datos.gov.co. No se guarda ningún secreto en el repositorio.

## Flujo

```
extract_*.py ─► validar (pandera) ─► suprimir n<5 ─► data/cache/<fuente>.parquet
                                                         │
                            transform.py (tasas) ◄───────┘
                                     │
                                  load.py ─► public/data/
```

Si una fuente falla, su caché no cambia y `data/estado_fuentes.json` registra el intento, el
error y la fecha del último éxito. También se descarta una extracción vacía, con columnas
inesperadas o con menos de la mitad de las filas anteriores.

| Módulo | Fuente | Qué publica |
|---|---|---|
| `extract_sispro` | Informes Power BI de SISPRO | Indicadores Res. 256 por territorio e IPS |
| `extract_supersalud` | Informe mensual y base semestral | Tasa oficial y reclamos por EPS y motivo |
| `extract_adres` | BDUA en datos.gov.co | Afiliados (una foto por mes) |
| `extract_reps` | REPS en datos.gov.co | Prestadores, sedes y capacidad |
| `extract_dane` | Cuadros de Estadísticas Vitales | Defunciones, causas 6/67, sitio |
| `extract_poblacion` | Proyecciones del DANE | Población (denominador) |
| `extract_gobant` | Gobernación de Antioquia | Mortalidad materna |
| `extract_gis` | Servidor de mapas de la Alcaldía | Comunas y mortalidad por comuna |
| `extract_medata` | MEData | Atención prehospitalaria agregada |
| `extract_minsalud` | PDF del Ministerio | Encuesta por EPS y CSV en `data/pdf_csv/` |

## Salidas

| Archivo | Contenido |
|---|---|
| `public/data/series/<dimensión>.json` | Filas por territorio, incluidos desgloses |
| `public/data/ips/<indicador>.json` | Detalle por IPS de Medellín |
| `public/data/observatorio.parquet` | Tabla completa |
| `public/data/indicadores.json` | Fichas, fuentes, avisos y lo no disponible |
| `public/data/estado.json` | Estado y fechas de cada fuente |
| `public/data/geo/comunas.geojson` | 16 comunas y 5 corregimientos |
| `public/data/directorio/ips.json` | Sedes de IPS y de transporte especial de Medellín (REPS) |
| `public/data/directorio/capacidad_sedes.json` | Capacidad declarada por sede (corte de 2022) |
| `public/data/descargas/observatorio-csv.zip` | Todos los datos en CSV, con fichas, columnas y fuentes |
| `public/data/diccionario.json` | Columnas, códigos y cobertura de cada indicador |
| `public/data/manifiesto.json` | Fechas de corte y tamaños |
| [`docs/diccionario-datos.md`](../docs/diccionario-datos.md) | El mismo diccionario, para leer |

El diccionario se genera en cada corrida. Una columna nueva sin descripción en
`etl/diccionario.py` detiene la publicación, y las pruebas comprueban contra los datos lo
que el texto afirma.

Para el buscador de IPS, cruce `ips_codigo_habilitacion` (indicadores) con
`codigo_habilitacion` (directorio). Algunas sedes que reportaron ya no están en el REPS
vigente: tienen indicadores y no ficha de directorio.

## Privacidad: quién aparece con nombre

SISPRO también recibe reportes de **profesionales independientes**, que son personas
naturales. Cuentan en los totales, pero **nunca** en el detalle: solo se publica nombre y
detalle de prestadores que el REPS confirma como IPS o transporte especial **con NIT**. Lo
que no se puede confirmar queda fuera. El directorio no incluye teléfonos, correos ni
documentos.

Cada JSON de datos tiene la forma
`{"comunes": {...}, "columnas": [...], "filas": [[...]]}`: una fila completa es `comunes`
más los valores de `columnas`.

## Esquema

Las columnas pedidas: `indicador_id, dimension, fuente, territorio_cod, territorio,
ips_codigo_habilitacion, ips_nombre, eps, periodo, valor, numerador, denominador, unidad,
fecha_corte, es_preliminar, url_fuente`.

Añadidas:

| Columna | Para qué |
|---|---|
| `eps_codigo` | Cruzar reclamos con afiliados |
| `categoria` | Causa de muerte, motivo de reclamo, tipo de capacidad |
| `n_reportantes` | Cuántos prestadores entran en un total |
| `n_excluidos` | Cuántos reportes quedaron fuera por inconsistentes |
| `suprimido` | Distinguir «oculto por privacidad» de «sin dato» |

- `territorio_cod`: `05001`, `05`, `00` (Colombia) o `05001-C14` (comuna).
- `periodo`: `2026-09` (mes de corte), `2026-S1`, `2025` o `2023-2025`.

## Supresión

Se oculta la celda cuando el conteo de personas o eventos está entre **1 y 4** (los ceros se
muestran). En tasas basta que numerador o denominador estén en ese rango; en tiempos de
espera, que el denominador lo esté. Si en un desglose quedara una sola celda oculta, se
oculta además la siguiente más pequeña para que no se deduzca del total. Las reglas están en
`etl/common/supresion.py` y `etl/config.py`; el tipo de cada indicador, en el catálogo.

## Reportes imposibles

En las proporciones de la Res. 256 se excluye el reporte de un prestador en un periodo cuando
su numerador supera al denominador (por ejemplo, más caídas que personas atendidas). La regla
se aplica a la suma de las filas del prestador, porque SISPRO a veces trae el numerador y el
denominador en filas distintas. El total anota cuántos se excluyeron (`n_excluidos`); en el
detalle, la fila queda sin cifras. No se aplica a tiempos de espera ni a los indicadores que
el Ministerio calcula por territorio, y no detecta otros errores de reporte. La marca
`excluye_imposibles` del catálogo dice a qué indicadores alcanza.

## Cifras calculadas aquí

| Cifra | Cálculo | Precaución |
|---|---|---|
| Totales de la Res. 256 | Σ numeradores ÷ Σ denominadores | No es un agregado publicado por el Ministerio |
| Tasa bruta de mortalidad | Defunciones ÷ población × 100.000 | Sin ajuste por edad; solo años completos |
| Reclamos por 10.000 afiliados | Reclamos del semestre ÷ afiliados BDUA | El denominador es la foto más reciente; mínimo 1.000 afiliados |

La tasa **oficial** de la Supersalud es acumulada del año y usa el promedio de afiliados: no
es comparable de forma directa con la semestral calculada aquí.

## Catálogo de indicadores

`data/indicadores.json` se genera desde las fichas técnicas oficiales:

```powershell
.venv\Scripts\python.exe -m etl.herramientas.generar_catalogo
```

Edite `etl/herramientas/generar_catalogo.py`, no el JSON.

## Mantenimiento manual

- **Informes del Ministerio:** las direcciones son de la edición 2025 (`extract_minsalud.py`).
- **DANE 2019–2023:** los libros definitivos están protegidos con contraseña y no se abren;
  las defunciones por causa empiezan en 2024. Las series largas de mortalidad salen de
  SISPRO (infantil desde 2016, materna desde 2014), la Gobernación (materna desde 2005) y
  el mapa de la Alcaldía (por comuna, 2012–2022).
- **REPS:** vea [`data/manual/reps/README.md`](../data/manual/reps/README.md).
- **SISPRO y Ranking:** el acceso a Power BI no está documentado y puede cambiar sin aviso.
- **Licencia DANE:** falta la confirmación escrita antes del lanzamiento público.
