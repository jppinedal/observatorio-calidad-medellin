# Diccionario de datos

> Lo genera el ETL en cada corrida a partir de `etl/diccionario.py`, el catálogo y los datos.
> No lo edite a mano.

## Cómo leer los datos

- Valor vacío con `suprimido = true`: oculto por privacidad. No es cero.
- Valor vacío con `suprimido = false`: no se puede calcular (la mortalidad de la comuna «sin información» no tiene población) o, en el detalle con `n_excluidos = 1`, el reporte se excluyó.
- En las proporciones de la Res. 256 los totales excluyen los reportes con numerador mayor que el denominador; `n_excluidos` dice cuántos. La regla no detecta otros errores de reporte.
- Un periodo que no aparece es un periodo sin reporte. No es cero.
- No sume ni promedie tasas: vuelva a dividir la suma de numeradores por la de denominadores.
- En un desglose con celdas ocultas, la suma de las partes no alcanza el total.
- Los totales de la Res. 256 incluyen a todos los que reportan; el detalle solo a las instituciones. La suma del detalle no alcanza el total.
- No una en una misma serie los periodos separados por un quiebre de serie.
- No compare cifras por lugar de residencia con cifras por lugar de atención u ocurrencia.
- No hay tasa de reclamos para una EPS con menos de 1.000 afiliados en el territorio.

- **Los indicadores de la Resolución 256 de 2016 son autorreportados por las IPS.**
- **Esta aplicación no es un ranking oficial.**
- **Las celdas con entre 1 y 4 personas o eventos se ocultan.**

## Formato de los JSON de datos

Los archivos de `series/`, `ips/` y `directorio/` tienen la forma
`{"comunes": {...}, "columnas": [...], "filas": [[...]]}`. Cada fila completa son los
valores de `comunes` más los de `filas` en el orden de `columnas`.

## Indicadores (formato largo)

Una fila por indicador, territorio o institución, desglose y periodo.

Archivos: `observatorio.parquet`, `series/<dimensión>.json`, `ips/<indicador>.json`, `observatorio.csv (en el ZIP)`.

| Columna | Tipo | Obligatoria | Descripción |
|---|---|---|---|
| `indicador_id` | texto | sí | Identificador del indicador. Cruza con `id` de indicadores.json. |
| `dimension` | texto | sí | Grupo temático (ver Códigos). |
| `fuente` | texto | sí | Identificador de la fuente (ver Códigos). |
| `territorio_cod` | texto | sí | Código del territorio: DIVIPOLA, `00` para el país y `05001-Cnn` para comunas. |
| `territorio` | texto | sí | Nombre del territorio. |
| `ips_codigo_habilitacion` | texto | no | Código REPS de la sede, 12 dígitos. Solo en el detalle por institución de Medellín. |
| `ips_nombre` | texto | no | Nombre de la institución según SISPRO. Vacío en filas por territorio. |
| `eps` | texto | no | Nombre de la EPS; en reclamos incluye el régimen. Vacío cuando la fila no es de una EPS. |
| `periodo` | texto | sí | Periodo de la cifra (ver Formatos de periodo). |
| `valor` | decimal | no | Valor en la unidad de la fila. Vacío si está oculto o no se puede calcular. |
| `numerador` | decimal | no | Numerador de la tasa o del promedio. En los conteos de defunciones, reclamos y registros de atención repite el valor; en la mortalidad por comuna son las defunciones. Vacío si está oculto o no aplica (población, afiliados y oferta). |
| `denominador` | decimal | no | Denominador de la tasa o del promedio. En una celda oculta solo se conserva si es de al menos 5. Vacío si no aplica. |
| `unidad` | texto | sí | Unidad de `valor`. |
| `fecha_corte` | texto | sí | Último día que cubre la cifra, AAAA-MM-DD. En REPS y BDUA, la fecha de la foto. |
| `es_preliminar` | lógico | sí | `true` si la fuente marca la cifra como preliminar. `false` también cuando la fuente no hace esa distinción. |
| `url_fuente` | texto | sí | Página, informe o archivo del que sale la cifra. |
| `eps_codigo` | texto | no | Código de la EPS en Supersalud y BDUA; une reclamos con afiliados. La encuesta no lo trae. |
| `categoria` | texto | no | Desglose: causa de muerte, motivo de reclamo, tipo de capacidad, naturaleza jurídica, finalización o respuesta. Vacío en totales. |
| `n_reportantes` | entero | no | Cuántos prestadores, incluidos profesionales independientes, entran en un total por territorio de la Res. 256, sin contar los excluidos. Vacío en las demás filas. |
| `n_excluidos` | entero | no | Reportes excluidos por tener numerador mayor que el denominador (proporciones de la Res. 256). En un total, cuántos; en el detalle por institución, `1` si ese reporte se excluyó y queda sin cifras. Vacío donde la regla no aplica. |
| `suprimido` | lógico | sí | `true` si la cifra se ocultó por privacidad o para que otra no se deduzca. |

## Directorio de instituciones

Una fila por sede de IPS o de transporte especial de Medellín, solo con NIT.

Archivos: `directorio/ips.json`, `ips.csv (en el ZIP)`.

| Columna | Tipo | Obligatoria | Descripción |
|---|---|---|---|
| `codigo_habilitacion` | texto | sí | Código REPS de la sede, 12 dígitos. Une con `ips_codigo_habilitacion`. |
| `codigo_prestador` | texto | sí | Primeros 10 dígitos: identifica al prestador, que puede tener varias sedes. |
| `nombre_prestador` | texto | sí | Razón social del prestador. |
| `nombre_sede` | texto | sí | Nombre de la sede; si el REPS no lo trae, repite el del prestador. |
| `clase` | texto | sí | `IPS` o `Transporte especial de pacientes`. |
| `naturaleza_juridica` | texto | no | `Pública`, `Privada` o `Mixta`. |
| `es_ese` | lógico | sí | `true` si es una Empresa Social del Estado. |
| `direccion` | texto | no | Dirección de la sede. |
| `fecha_corte` | texto | sí | Fecha de corte del REPS publicado en datos abiertos. |

## Capacidad instalada por sede

Una fila por sede y tipo de capacidad. Es una foto antigua (2022) y no equivale a los servicios habilitados.

Archivos: `directorio/capacidad_sedes.json`, `capacidad_sedes.csv (en el ZIP)`.

| Columna | Tipo | Obligatoria | Descripción |
|---|---|---|---|
| `codigo_habilitacion` | texto | sí | Código REPS de la sede. Une con el directorio. |
| `grupo` | texto | sí | Grupo de capacidad: camas, camillas, salas, consultorios, sillas, ambulancias o unidad móvil. |
| `descripcion` | texto | sí | Tipo dentro del grupo, con los nombres del REPS. |
| `cantidad` | entero | sí | Unidades declaradas. |
| `fecha_corte` | texto | sí | Fecha de corte del dataset de capacidad. |

## Formatos de periodo

| Ejemplo | Significado |
|---|---|
| `2025` | Un año. Si es preliminar y la fecha de corte es anterior al 31 de diciembre, cubre solo hasta esa fecha. |
| `2026-09` | Mes en que cierra el corte. En SISPRO la ventana de cada corte no está documentada; en la tasa oficial de reclamos es el acumulado desde enero; en REPS y BDUA, el mes de la foto. |
| `2026-S1` | Semestre. |
| `2023-2025` | Acumulado de varios años. |

## Códigos

### dimension

| Código | Nombre |
|---|---|
| `seguridad_efectividad` | Seguridad y efectividad |
| `mortalidad` | Mortalidad |
| `urgencias_traslados` | Urgencias y traslados |
| `percepcion_experiencia` | Percepción y experiencia |
| `oferta` | Contexto de oferta |
| `contexto` | Denominadores: población y afiliados |

### territorio_cod

| Código | Nombre |
|---|---|
| `00` | Colombia |
| `05` | Antioquia |
| `05001` | Medellín |
| `05001-C01` | Comuna 1 · Popular |
| `05001-C02` | Comuna 2 · Santa Cruz |
| `05001-C03` | Comuna 3 · Manrique |
| `05001-C04` | Comuna 4 · Aranjuez |
| `05001-C05` | Comuna 5 · Castilla |
| `05001-C06` | Comuna 6 · Doce de Octubre |
| `05001-C07` | Comuna 7 · Robledo |
| `05001-C08` | Comuna 8 · Villa Hermosa |
| `05001-C09` | Comuna 9 · Buenos Aires |
| `05001-C10` | Comuna 10 · La Candelaria |
| `05001-C11` | Comuna 11 · Laureles Estadio |
| `05001-C12` | Comuna 12 · La América |
| `05001-C13` | Comuna 13 · San Javier |
| `05001-C14` | Comuna 14 · El Poblado |
| `05001-C15` | Comuna 15 · Guayabal |
| `05001-C16` | Comuna 16 · Belén |
| `05001-C50` | Corregimiento 50 · San Sebastián de Palmitas |
| `05001-C60` | Corregimiento 60 · San Cristóbal |
| `05001-C70` | Corregimiento 70 · Altavista |
| `05001-C80` | Corregimiento 80 · San Antonio de Prado |
| `05001-C90` | Corregimiento 90 · Santa Elena |
| `05001-C99` | Sin información de comuna |

### fuente

| Código | Nombre | Licencia | Enlace |
|---|---|---|---|
| `sispro_res256` | SISPRO, Ministerio de Salud: indicadores de la Resolución 256 de 2016 | No declarada en la página de consulta | <https://rssvr2.sispro.gov.co/IndicadoresMOCA/Resolucion256-2016.aspx> |
| `gobant_materna` | Gobernación de Antioquia: mortalidad materna | CC BY-SA 4.0 | <https://www.datos.gov.co/d/22wy-39ih> |
| `dane_eevv` | DANE: Estadísticas Vitales | Uso con cita; redistribución pendiente de confirmación escrita | <https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones> |
| `dane_poblacion` | DANE: proyecciones de población | Uso con cita | <https://www.dane.gov.co/index.php/estadisticas-por-tema/demografia-y-poblacion/proyecciones-de-poblacion> |
| `supersalud_reclamos` | Superintendencia Nacional de Salud: reclamos en salud | CC BY 4.0 (base de reclamos) | <https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas> |
| `adres_bdua` | ADRES: Base de Datos Única de Afiliados | CC BY-SA 4.0 | <https://www.datos.gov.co/d/tq4m-hmg2> |
| `reps_datos_abiertos` | Ministerio de Salud: REPS en datos abiertos | CC BY-SA 4.0 | <https://www.datos.gov.co/d/c36g-9fc2> |
| `gis_comunas` | Alcaldía de Medellín: servidor de mapas | Créditos a Secretaría de Salud y Planeación; sin licencia explícita | <https://www.medellin.gov.co/servidormapas/rest/services/salud_protec_soc/VC_Datos_Enfermedades/MapServer> |
| `medata_aph` | MEData: atención de urgencias en el sitio del evento | CC BY-SA 4.0 | <https://medata.app.medellin.gov.co> |
| `minsalud_pdf` | Ministerio de Salud: informes en PDF | Sin aviso en los documentos | <https://www.minsalud.gov.co> |

Cita obligatoria: Fuente: Departamento Administrativo Nacional de Estadística: www.dane.gov.co

### sentido

| Código | Significado |
|---|---|
| `mayor_es_mejor` | Más alto es mejor |
| `menor_es_mejor` | Más bajo es mejor |
| `neutro` | Sin juicio de valor: no lleva semáforo |

### tipo_supresion

| Código | Regla |
|---|---|
| `conteo` | Se oculta un conteo entre 1 y 4 |
| `proporcion` | Se oculta si el numerador o el denominador están entre 1 y 4 |
| `promedio` | Se oculta si el denominador (personas) está entre 1 y 4 |
| `ninguna` | No se oculta: cifras de oferta, población o porcentajes publicados sin conteos |

## Cómo cruzar las tablas

| De | A | Nota |
|---|---|---|
| indicadores.indicador_id | indicadores.json → indicadores[].id | Ficha de cada indicador |
| indicadores.fuente | indicadores.json → fuentes | Licencia, enlace y cita |
| indicadores.ips_codigo_habilitacion | ips.codigo_habilitacion | Algunas sedes que reportaron ya no están en el REPS vigente |
| capacidad_sedes.codigo_habilitacion | ips.codigo_habilitacion | No todas las sedes tienen capacidad registrada |
| reclamos: eps_codigo + territorio_cod | afiliados_bdua: eps_codigo + territorio_cod | Denominador de las tasas por EPS |
| indicadores.territorio_cod (05001-Cnn) | geo/comunas.geojson → territorio_cod | Mapa por comuna |

## Otros archivos publicados

### indicadores.json

Avisos, fuentes, ficha de cada indicador y lo que no está disponible.

| Campo | Descripción |
|---|---|
| `avisos` | Textos que la app debe mostrar de forma visible. |
| `fuentes` | Por identificador: `nombre`, `url`, `licencia` y, si se exige, `cita`. |
| `indicadores` | Lista de fichas (campos en la tabla siguiente). |
| `no_disponibles` | Lo que no existe como dato abierto: `id`, `dimension`, `nombre`, `mensaje`, `alternativa`, `url`. |

### estado.json

Último intento de cada fuente.

| Campo | Descripción |
|---|---|
| `estado` | `ok` o `error`. |
| `ultimo_intento` | Fecha y hora UTC del último intento. |
| `ultimo_exito` | Fecha y hora UTC de la última extracción válida. |
| `mensaje` | Error del último intento, si falló. |
| `avisos` | Advertencias de la última extracción válida. |
| `filas` | Filas guardadas. |
| `fecha_corte_max` | Corte más reciente de la fuente. |
| `meta` | Detalles propios de cada fuente (archivos leídos, fechas de actualización). |

### manifiesto.json

Resumen de lo publicado.

| Campo | Descripción |
|---|---|
| `indicadores` | Por indicador: `filas`, `fecha_corte_min`, `fecha_corte_max`, `suprimidas`, `con_detalle_ips`. |
| `fecha_corte_afiliados_para_tasas` | Foto de la BDUA usada como denominador de las tasas de reclamos. |
| `archivos` | Tamaño en bytes de cada archivo publicado. |

### geo/comunas.geojson

Polígonos de las 16 comunas y los 5 corregimientos.

| Campo | Descripción |
|---|---|
| `territorio_cod` | `05001-Cnn`. |
| `nombre` | Tipo, número y nombre. |

### diccionario.json

Este diccionario en forma estructurada.

| Campo | Descripción |
|---|---|
| `tablas` | Columnas de cada tabla, con tipo, obligatoriedad y descripción. |
| `codigos` | Valores posibles de las columnas codificadas. |
| `reglas` | Cómo leer los datos. |
| `cobertura` | Por indicador: territorios, desgloses, categorías y periodos disponibles. |

### Campos de cada ficha en indicadores.json

| Campo | Descripción |
|---|---|
| `id` | Identificador del indicador. |
| `nombre` | Nombre corto. |
| `dimension` | Grupo temático. |
| `fuente` | Fuente (clave en `fuentes`). |
| `definicion` | Qué mide. |
| `formula` | Cómo se calcula. |
| `numerador` | Qué se cuenta arriba. |
| `denominador` | Qué se cuenta abajo, o «No aplica». |
| `unidad` | Unidad publicada. |
| `sentido` | Hacia dónde es mejor. |
| `tipo_supresion` | Regla de privacidad que le aplica. |
| `ficha_oficial` | `true` si la definición sale de una ficha técnica oficial. |
| `enlace_ficha` | Ficha técnica oficial (con página) o, si no existe, la fuente. |
| `ficha_codigo` | Código en las fichas de la Res. 256. |
| `unidad_ficha` | Unidad tal como la escribe la ficha. |
| `periodicidad_ficha` | Periodicidad que declara la ficha. |
| `notas` | Advertencias de lectura. |
| `quiebre_serie` | `{desde, nota}`: a partir de ese periodo la serie no es comparable. |
| `desgloses` | Columnas cuyas partes suman un total; guían la supresión complementaria. |
| `excluye_imposibles` | `true` si se excluyen los reportes con numerador mayor que el denominador. |

## Tablas extraídas de PDF (`data/pdf_csv/`)

Están en el repositorio como respaldo verificable; la app no las publica.

### encuesta_satisfaccion_2025_experiencia_eps.csv

Encuesta nacional de satisfacción 2025, tabla 14. Porcentajes con punto decimal; vacío si el informe no imprime cifra.

| Columna | Descripción |
|---|---|
| `eps` | EPS tal como la escribe el informe; incluye `INDICADOR NACIONAL`. |
| `Bueno` | % que respondió «bueno». |
| `Muy bueno` | % «muy bueno». |
| `Ni bueno ni malo` | % «ni bueno ni malo». |
| `Malo` | % «malo». |
| `Muy malo` | % «muy malo». |

### encuesta_satisfaccion_2025_recomendaria_eps.csv

Encuesta nacional de satisfacción 2025, tabla 16. Porcentajes con punto decimal.

| Columna | Descripción |
|---|---|
| `eps` | EPS tal como la escribe el informe; incluye `INDICADOR NACIONAL`. |
| `No recomendaría` | % que no recomendaría su EPS. |
| `Sí recomendaría` | % que sí la recomendaría. |

### evaluacion_actores_2025_reclamos_departamento.csv

Evaluación de actores 2025, tabla 13: reclamos de enero a diciembre de **2024**. Los valores son texto con formato colombiano, tal como se imprimen.

| Columna | Descripción |
|---|---|
| `DEPARTAMENTO` | Departamento o distrito; la última fila es el total. |
| `PROMEDIO MENSUAL RECLAMOS` | Reclamos promedio por mes. |
| `TOTAL, RECLAMOS EN SALUD` | Reclamos del año (punto de miles). |
| `%` | Participación en el total. |
| `TASA AFILIADOS 12 MESES` | Reclamos por 10.000 afiliados promedio del año (coma decimal). |

### ranking_ips_2025_ips_por_departamento.csv

Ranking de IPS 2025, tabla 5: IPS por departamento según el REPS de diciembre de 2025.

| Columna | Descripción |
|---|---|
| `departamento` | Departamento; algunos distritos aparecen por separado. |
| `ips` | Número de IPS. |

## Indicadores: Seguridad y efectividad

### Reingreso hospitalario en menos de 15 días

`res256_p214_reingreso_15d` · ficha P.2.14

Expresa la proporción de reingresos de pacientes hospitalizados en menos de 15 días, en un periodo determinado.

- **Unidad:** por 1.000 egresos. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de pacientes que reingresan al servicio de hospitalización, en la misma institución, antes de 15 días, por el mismo diagnóstico de egreso en el período y el número total de egresos vivos atendidos en el servicio de hospitalización en el periodo por 1000 egresos.
- **Numerador:** Número de pacientes que reingresan al servicio de hospitalización, en la misma institución,antes de 15 días, por el mismo diagnóstico de egreso en el período.
- **Denominador:** Número total de egresos vivos atendidos en el servicio de hospitalización en el periodo
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-06 a 2025-12 (último corte 2025-12-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=111)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Reingreso a urgencias en menos de 72 horas

`res256_p213_reingreso_urgencias_72h` · ficha P.2.13

Expresa la proporción de pacientes atendidos en urgencias que reingresan al mismo servicio de la misma institución por el mismo diagnóstico de egreso dentro de las 72 horas posteriores dado de alta.

- **Unidad:** %. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de pacientes que reingresan al servicio de urgencias en la misma institución antes de 72 horas con el mismo diagnóstico de egreso y el número total de egresos vivos atendidos en el servicio de urgencias durante el periodo definido, multiplicado por 100 expresado como porcentaje (%).
- **Numerador:** Número de pacientes que reingresan al servicio de urgencias en la misma institución antes de 72 horas con el mismo diagnóstico de egreso
- **Denominador:** Número total de egresos vivos atendidos en el servicio de urgencias durante el periodo definido
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-06 a 2025-12 (último corte 2025-12-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=110)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Caídas de pacientes en hospitalización

`res256_p206_caidas_hospitalizacion` · ficha P.2.6

Es un estimador de las caídas de pacientes en hospitalización en un mes de seguimiento.

- **Unidad:** por 1.000 días de estancia. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número total de pacientes hospitalizados que sufren caídas en el periodo y la sumatoria de días de estancia de los pacientes en los servicios de hospitalización por 1000.
- **Numerador:** Número total de pacientes hospitalizados que sufren caídas en el periodo.
- **Denominador:** Sumatoria de días de estancia de los pacientes en los servicios de hospitalización en el periodo.
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=103)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Caídas de pacientes en urgencias

`res256_p207_caidas_urgencias` · ficha P.2.7

Es un estimador de las caídas de pacientes en urgencias en un mes de seguimiento.

- **Unidad:** por 1.000 personas atendidas. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número total de pacientes atendidos en urgencias que sufren caídas en el periodo y el total de personas atendidas en urgencias en el periodo por 1000
- **Numerador:** Número total de pacientes atendidos en urgencias que sufren caídas en el periodo.
- **Denominador:** Total de personas atendidas en urgencias en el periodo
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=104)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Caídas de pacientes en consulta externa

`res256_p208_caidas_consulta_externa` · ficha P.2.8

Es un estimador de las caídas de pacientes en consulta externa en un mes de seguimiento.

- **Unidad:** por 1.000 personas atendidas. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número total de pacientes atendidos en consulta externa que sufren caídas en el periodo y el total de personas atendidas en consulta externa en el periodo por 1000
- **Numerador:** Número total de pacientes atendidos en consulta externa que sufren caídas en el periodo.
- **Denominador:** Total de personas atendidas en consulta externa
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=105)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Caídas en apoyo diagnóstico y terapéutico

`res256_p209_caidas_apoyo_diagnostico` · ficha P.2.9

Es un estimador de las caídas de pacientes en Apoyo Diagnóstico y Complementación Terapéutica en un mes de seguimiento.

- **Unidad:** por 1.000 personas atendidas. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número total de pacientes atendidos en el servicio de Apoyo Diagnóstico y Complementación Terapéutica que sufren caídas en el periodo y el total de personas atendidas en Apoyo Diagnóstico y Complementación Terapéutica en el periodo por 1000
- **Numerador:** Número total de pacientes atendidos en el servicio de Apoyo Diagnóstico y Complementación Terapéutica que sufren caídas
- **Denominador:** Total de personas atendidas en el servicio de apoyo diagnóstico y complementación terapéutica.
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=106)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Eventos adversos por medicamentos en hospitalización

`res256_p210_eventos_medicamentos_hospitalizacion` · ficha P.2.10

Expresa el número de eventos adversos relacionados con la administración de medicamentos en el servicio de hospitalización.

- **Unidad:** %. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de eventos adversos relacionados con la administración de medicamentos en hospitalización y el total de egresos de hospitalización en el periodo por 100 expresado como porcentaje (%).
- **Numerador:** Número de eventos adversos relacionados con la administración de medicamentos en hospitalización.
- **Denominador:** Total de egresos de hospitalización.
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=107)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Eventos adversos por medicamentos en urgencias

`res256_p211_eventos_medicamentos_urgencias` · ficha P.2.11

Expresa el número de eventos adversos relacionados con la administración de medicamentos en el servicio de urgencias.

- **Unidad:** %. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de eventos adversos relacionados con la administración de medicamentos en urgencias y el total de personas atendidas en urgencias en el periodo por 100 expresado como porcentaje (%).
- **Numerador:** Número de eventos adversos relacionados con la administración de medicamentos en urgencias.
- **Denominador:** Total de personas atendidas en urgencias.
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=108)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Úlceras por presión

`res256_p212_ulceras_presion` · ficha P.2.12

Expresa el número de pacientes hospitalizados que durante su permanencia desarrollaron úlceras por presión en un periodo determinado.

- **Unidad:** por 1.000 días de estancia. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de pacientes que desarrollan úlceras por presión en la institución y la sumatoria de días de estancia de los pacientes en los servicios de hospitalización por 1000.
- **Numerador:** Número de pacientes que desarrollan úlceras por presión en la institución en el periodo
- **Denominador:** Sumatoria de días de estancia de los pacientes en los servicios de hospitalización
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-03 (último corte 2026-03-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=109)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Cancelación de cirugía programada

`res256_p215_cancelacion_cirugia` · ficha P.2.15

Expresa la proporción de cirugías programadas en quirófano que son canceladas por causas atribuibles a la institución.

- **Unidad:** %. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número total de cirugías programadas que fueron canceladas por causas atribuibles a la institución y número total de cirugías programadas en un periodo determinado por 100 expresado como porcentaje (%).
- **Numerador:** Número total de cirugías programadas que fueron canceladas por causas atribuibles a la institución
- **Denominador:** Número total de cirugías programadas
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=112)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Reingreso por infección respiratoria aguda en menores de 5 años

`res256_p17_reingreso_ira` · ficha P.1.7

Expresa la proporción de reingreso hospitalario por IRA en menores de 5 años, en un periodo determinado.

- **Unidad:** %. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de menores de 5 años con reingreso hospitalario por IRA dentro de los 20 días después del primer egreso por IRA, en la misma institución y el número de menores de 5 años con al menos un egreso por IRA multiplicado por 100 y expresado como porcentaje (%).
- **Numerador:** Número de menores de 5 años con reingreso hospitalario por IRA dentro de los 20 días después del primer egreso por IRA, en la misma institución.
- **Denominador:** Número de menores de 5 años con al menos un egreso por IRA
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-S1 a 2025-12 (último corte 2025-12-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=78)
- ⚠️ **Quiebre de serie desde 2025-01:** En 2025 el denominador nacional cambia de escala sin explicación oficial: no comparar con periodos anteriores.
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Partos por cesárea

`res256_p13_cesarea` · ficha P.1.3

Expresa la proporción de nacimientos por cesárea en la Institución Prestadora de Servicios de Salud en un periodo determinado.

- **Unidad:** %. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Cociente entre el número de nacidos vivos por cesárea y el total de nacidos vivos en un periodo determinado, multiplicado por 100%.
- **Numerador:** Número de nacidos vivos por cesárea
- **Denominador:** Total de nacidos vivos
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-S1 a 2026-06 (último corte 2026-06-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=74)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Espera en urgencias para pacientes Triage II

`res256_p310_triage2` · ficha P.3.10

Expresa el tiempo de espera en minutos para el paciente clasificado como Triage 2, en el servicio de urgencias hasta que se inicia la atención en consulta de urgencias por médico.

- **Unidad:** minutos. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria del número de minutos transcurridos a partir de que el paciente es clasificado como Triage 2 y el momento en el cual es atendido en consulta de Urgencias por médico y el número total de pacientes clasificados como Triage 2, en un periodo determinado.
- **Numerador:** Sumatoria del número de minutos transcurridos a partir de que el paciente es clasificado como Triage 2 y el momento en el cual es atendido en consulta de Urgencias por médico.
- **Denominador:** Número total de pacientes clasificados como Triage 2, en un periodo determinado
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=123)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de medicina general

`res256_p31_cita_medicina_general` · ficha P.3.1

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Medicina General de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de los días calendario entre la fecha en la que se asignó la cita de Medicina general de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Medicina General de primera vez asignadas en un periodo determinado.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Medicina general de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Medicina General de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=114)
- **Notas:** Corte nacional atípico en 2025-09. Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de odontología general

`res256_p32_cita_odontologia` · ficha P.3.2

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Odontología General de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Odontología general de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Odontología General de primera vez asignadas en el periodo.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Odontología general de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Odontología General de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=115)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de medicina interna

`res256_p33_cita_medicina_interna` · ficha P.3.3

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Medicina Interna de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de los días calendario entre la fecha en la que se asignó la cita de Medicina Interna de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Medicina Interna de primera vez asignadas en un periodo determinado.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Medicina Interna de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Medicina interna de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=116)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de pediatría

`res256_p34_cita_pediatria` · ficha P.3.4

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Pediatría de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de los días calendario entre la fecha en la que se asignó la cita de Pediatría de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Pediatría de primera vez asignadas en un periodo determinado.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Pediatría de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Pediatría de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=117)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de ginecología

`res256_p35_cita_ginecologia` · ficha P.3.5

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Ginecología de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de los días calendario entre la fecha en la que se asignó la cita de Ginecología de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Ginecología de primera vez asignadas en un periodo determinado.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Ginecología de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Ginecología de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=118)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de obstetricia

`res256_p36_cita_obstetricia` · ficha P.3.6

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Obstetricia de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de los días calendario entre la fecha en la que se asignó la cita de Obstetricia de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Obstetricia de primera vez asignadas en un periodo determinado.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Obstetricia de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Obstetricia de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=119)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Espera para cita de cirugía general

`res256_p37_cita_cirugia_general` · ficha P.3.7

Expresa el tiempo de espera en días calendario, que transcurren entre la fecha de solicitud de la cita para consulta por Cirugía General de primera vez por parte del paciente/usuario a la IPS y la fecha en que es asignada.

- **Unidad:** días. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre la sumatoria de la diferencia de los días calendario entre la fecha en la que se asignó la cita de Cirugía General de primera vez y la fecha en la cual el usuario la solicitó y el número total de citas de Cirugía General de primera vez asignadas en un periodo determinado.
- **Numerador:** Sumatoria de la diferencia de días calendario entre la fecha en la que se asignó la cita de Cirugía General de primera vez y la fecha en la cual el usuario la solicitó
- **Denominador:** Número total de citas de Cirugía General de primera vez asignadas
- **Privacidad:** Se oculta si el denominador (personas) está entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=120)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

## Indicadores: Mortalidad

### Mortalidad perinatal (por institución que atiende)

`res256_p14_mortalidad_perinatal` · ficha P.1.4

Expresa la relación entre de defunciones de fetos de 22 semanas completas (154 días) de gestación o con 500 gramos o más de peso y los siete días completos después del nacimiento, por cada 1.000 nacimientos

- **Unidad:** por 1.000 nacimientos. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de muertes fetales con 22 semanas completas (154 días) de gestación o con 500 gramos o más de peso y los siete días completos después del nacimiento y el número de nacidos vivos más el número de muertes fetales con 22 semanas completas (154 días) de gestación o con 500 gramos o más de peso en un periodo determinado multiplicado por 1000.
- **Numerador:** Número de muertes fetales con 22 semanas completas (154 días) de gestación o con 500 gramos o más de peso y los siete días completos después del nacimiento.
- **Denominador:** Número total de nacidos vivos más el número de muertes fetales con 22 semanas completas (154 días) de gestación o con 500 gramos o más de peso
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-S1 a 2026-06 (último corte 2026-06-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=75)
- **Notas:** Se asigna a la IPS que atiende, no al municipio de residencia. Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Mortalidad infantil (menores de 1 año)

`res256_d13_mortalidad_infantil` · ficha D.1.3

Es el número de defunciones de niños menores de 1 año por cada 1.000 nacidos vivos, en un periodo y área geográfica determinada.

- **Unidad:** por 1.000 nacidos vivos. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de muertes en menores de 1 año y el número de nacidos vivos por 1.000 nacidos vivos
- **Numerador:** Número de muertes de menores de 1 año
- **Denominador:** Número de nacidos vivos
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2016-S1 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=13)
- **Notas:** SISPRO no documenta la ventana de cálculo de cada corte trimestral. Los totales territoriales son suma de numeradores sobre suma de denominadores reportados.

### Razón de mortalidad materna (país, SISPRO)

`res256_d12_mortalidad_materna` · ficha D.1.2

Expresa la relación de mujeres que fallecen por causas asociadas a la maternidad por cada 100.000 nacidos vivos.

- **Unidad:** por 100.000 nacidos vivos. **Sentido:** Más bajo es mejor.
- **Fórmula:** Cociente entre el número de muertes de mujeres durante el embarazo, parto o puerperio (42 días después del parto) por cualquier causa relacionada o agravada por el embarazo, parto o puerperio o su manejo, pero no por causas accidentales y el número total de nacidos vivos en un periodo determinado, multiplicado por un factor de 100.000 nacidos vivos.
- **Numerador:** Número de muertes de mujeres durante el embarazo, parto o puerperio (42 días después del parto) por cualquier causa relacionada o agravada por el embarazo, parto o puerperio o su manejo, pero no por causas accidentales.
- **Denominador:** Número total de nacidos vivos
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia.
- **Desglose:** ninguno.
- **Serie:** 2014 a 2024 (último corte 2024-12-31).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=12)

### Razón de mortalidad materna (Gobernación de Antioquia)

`mortalidad_materna`

Muertes maternas por cada 100.000 nacidos vivos, por año y acumulado de tres años.

- **Unidad:** por 100.000 nacidos vivos. **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 100.000
- **Numerador:** Muertes maternas
- **Denominador:** Nacidos vivos
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2005 a 2025 (último corte 2025-12-31).
- **Fuente:** `gobant_materna`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/22wy-39ih)
- **Notas:** Con menos de 5 muertes el año se oculta y solo se muestra el acumulado de tres años.

### Defunciones no fetales

`mortalidad_general_defunciones`

Defunciones no fetales por municipio o departamento de residencia.

- **Unidad:** defunciones. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Defunciones
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2024 a 2026 (último corte 2026-07-31); incluye cifras preliminares.
- **Fuente:** `dane_eevv`. [Fuente (sin ficha técnica oficial)](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones)
- **Notas:** Las cifras preliminares cubren solo parte del año.

### Defunciones por grandes causas (lista OPS 6/67)

`mortalidad_gran_causa_defunciones`

Defunciones por grupo de la lista 6/67 de la OPS, según residencia.

- **Unidad:** defunciones. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Defunciones del grupo
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (Afecciones originadas en el período perinatal, Causas externas, Enfermedades del sistema circulatorio, Enfermedades transmisibles, Neoplasias (tumores), Signos, síntomas y afecciones mal definidas, Todas las demás enfermedades); sin fila de total en este indicador.
- **Serie:** 2024 a 2026 (último corte 2026-07-31); incluye cifras preliminares.
- **Fuente:** `dane_eevv`. [Fuente (sin ficha técnica oficial)](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones)

### Tasa bruta de mortalidad general

`mortalidad_general_tasa`

Defunciones de residentes por cada 100.000 habitantes. Tasa bruta, no ajustada por edad.

- **Unidad:** por 100.000 habitantes. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** numerador / denominador × 100.000
- **Numerador:** Defunciones del año (DANE, definitivas)
- **Denominador:** Población proyectada (DANE)
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2024 a 2025 (último corte 2025-12-31).
- **Fuente:** `dane_eevv`. [Fuente (sin ficha técnica oficial)](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones)
- **Notas:** Calculada por el observatorio. No se calcula para años parciales. Sin ajuste por edad: una población más envejecida tiene tasas más altas sin que eso diga nada de la atención.

### Tasa bruta de mortalidad por grandes causas

`mortalidad_gran_causa_tasa`

Defunciones de cada grupo 6/67 por cada 100.000 habitantes, sin ajuste por edad.

- **Unidad:** por 100.000 habitantes. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** numerador / denominador × 100.000
- **Numerador:** Defunciones del grupo (DANE, definitivas)
- **Denominador:** Población proyectada (DANE)
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (Afecciones originadas en el período perinatal, Causas externas, Enfermedades del sistema circulatorio, Enfermedades transmisibles, Neoplasias (tumores), Signos, síntomas y afecciones mal definidas, Todas las demás enfermedades); sin fila de total en este indicador.
- **Serie:** 2024 a 2025 (último corte 2025-12-31).
- **Fuente:** `dane_eevv`. [Fuente (sin ficha técnica oficial)](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones)
- **Notas:** Calculada por el observatorio. No se calcula para años parciales. Sin ajuste por edad: una población más envejecida tiene tasas más altas sin que eso diga nada de la atención.

### Defunciones ocurridas en institución de salud

`defunciones_en_institucion_pct`

Porcentaje de defunciones no fetales ocurridas en hospital, clínica o centro de salud, por lugar de ocurrencia.

- **Unidad:** %. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** numerador / denominador × 100
- **Numerador:** Defunciones en hospital, clínica, centro o puesto de salud
- **Denominador:** Total de defunciones (incluye sitio sin información)
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia.
- **Desglose:** ninguno.
- **Serie:** 2024 a 2025 (último corte 2025-12-31).
- **Fuente:** `dane_eevv`. [Fuente (sin ficha técnica oficial)](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones)
- **Notas:** El DANE no lo publica por municipio en sus cuadros.

### Mortalidad general por comuna y corregimiento

`mortalidad_general_comuna`

Tasa de mortalidad general por comuna de residencia, publicada por la Alcaldía de Medellín.

- **Unidad:** por 100.000 habitantes. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Tasa publicada: defunciones ÷ población de la comuna × 100.000
- **Numerador:** Defunciones de residentes de la comuna
- **Denominador:** Población de la comuna (la capa no la publica)
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** comunas de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2012 a 2022 (último corte 2022-12-31).
- **Fuente:** `gis_comunas`. [Fuente (sin ficha técnica oficial)](https://www.medellin.gov.co/servidormapas/rest/services/salud_protec_soc/VC_Datos_Enfermedades/MapServer)
- **Notas:** Serie detenida en 2022. La capa no declara ajuste por edad: se lee como tasa bruta.

## Indicadores: Urgencias y traslados

### Satisfacción global con el transporte especial de pacientes

`res256_p314_satisfaccion_transporte` · ficha P.3.14

Expresa la proporción de usuarios satisfechos con los servicios recibidos en la IPS

- **Unidad:** %. **Sentido:** Más alto es mejor.
- **Fórmula:** Se calcula como el cociente entre el número de usuarios que respondieron “muy buena” o “buena” a la pregunta: ¿cómo calificaría su experiencia global respecto a los servicios de salud que ha recibido a través de su IPS?”, y el número de usuarios que respondieron la pregunta por 100 expresado como porcentaje (%).
- **Numerador:** Número de usuarios que respondieron “muy buena” o “buena” a la pregunta: ¿cómo calificaría su experiencia global respecto a los servicios de salud que ha recibido a través de su IPS?”
- **Denominador:** Número de usuarios que respondieron la pregunta
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=127)
- **Notas:** Solo las sedes de transporte especial que reportan, cruzadas por código con el REPS vigente. En Medellín son pocas. Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Registros de atención prehospitalaria

`aph_registros`

Registros de atención de urgencias en el sitio del evento, sin los marcados como duplicados.

- **Unidad:** registros. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de registros
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Medellín.
- **Desglose:** ninguno.
- **Serie:** 2018 a 2022 (último corte 2022-12-31).
- **Fuente:** `medata_aph`. [Fuente (sin ficha técnica oficial)](https://medata.app.medellin.gov.co)
- **Notas:** Serie 2018–2022 con meses faltantes y un salto en 2022; no es comparable entre años.

### Atención prehospitalaria por naturaleza del evento

`aph_registros_naturaleza`

Registros por naturaleza del evento.

- **Unidad:** registros. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de registros
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Medellín.
- **Desglose:** Categoría (Accidente de tránsito, Emergencia médica, Sin información); sin fila de total en este indicador.
- **Serie:** 2018 a 2022 (último corte 2022-12-31).
- **Fuente:** `medata_aph`. [Fuente (sin ficha técnica oficial)](https://medata.app.medellin.gov.co)

### Atención prehospitalaria por finalización

`aph_registros_finalizacion`

Registros por forma de finalización. Los valores vacíos o mal cargados se agrupan.

- **Unidad:** registros. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de registros
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Medellín.
- **Desglose:** Categoría (Alta en el sitio, Fallece en la atención, No regulado, Regulado, Se niega al traslado, Sin dato o dato inválido); sin fila de total en este indicador.
- **Serie:** 2018 a 2022 (último corte 2022-12-31).
- **Fuente:** `medata_aph`. [Fuente (sin ficha técnica oficial)](https://medata.app.medellin.gov.co)

### Atención prehospitalaria por comuna del evento

`aph_registros_comuna`

Registros por comuna o corregimiento.

- **Unidad:** registros. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de registros
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** comunas de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2018 a 2022 (último corte 2022-12-31).
- **Fuente:** `medata_aph`. [Fuente (sin ficha técnica oficial)](https://medata.app.medellin.gov.co)

### Meses con datos de atención prehospitalaria

`aph_meses_con_datos`

Meses del año con al menos un registro.

- **Unidad:** meses. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de meses
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Medellín.
- **Desglose:** ninguno.
- **Serie:** 2018 a 2022 (último corte 2022-12-31).
- **Fuente:** `medata_aph`. [Fuente (sin ficha técnica oficial)](https://medata.app.medellin.gov.co)

## Indicadores: Percepción y experiencia

### Satisfacción global con la IPS

`res256_p314_satisfaccion` · ficha P.3.14

Expresa la proporción de usuarios satisfechos con los servicios recibidos en la IPS

- **Unidad:** %. **Sentido:** Más alto es mejor.
- **Fórmula:** Se calcula como el cociente entre el número de usuarios que respondieron “muy buena” o “buena” a la pregunta: ¿cómo calificaría su experiencia global respecto a los servicios de salud que ha recibido a través de su IPS?”, y el número de usuarios que respondieron la pregunta por 100 expresado como porcentaje (%).
- **Numerador:** Número de usuarios que respondieron “muy buena” o “buena” a la pregunta: ¿cómo calificaría su experiencia global respecto a los servicios de salud que ha recibido a través de su IPS?”
- **Denominador:** Número de usuarios que respondieron la pregunta
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=127)
- **Notas:** Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Usuarios que recomendarían su IPS

`res256_p315_recomendaria` · ficha P.3.15

Expresa la proporción de usuarios que recomendaría su IPS a familiares y amigos

- **Unidad:** %. **Sentido:** Más alto es mejor.
- **Fórmula:** Se calcula como el cociente entre el número de usuarios que respondieron “definitivamente sí” o “probablemente sí” a la pregunta:” ¿recomendaría a sus familiares y amigos esta IPS?”, y el número de usuarios que respondieron la pregunta, por 100 expresado como porcentaje (%).
- **Numerador:** Número de usuarios que respondieron “definitivamente sí” o “probablemente sí” a la pregunta:” ¿recomendaría a sus familiares y amigos esta IPS?”
- **Denominador:** Número de usuarios que respondieron la pregunta
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín; detalle por institución de Medellín.
- **Desglose:** ninguno.
- **Serie:** 2021-03 a 2026-09 (último corte 2026-09-30).
- **Fuente:** `sispro_res256`. [Ficha técnica oficial](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf#page=128)
- **Notas:** Corte nacional atípico en 2024-09. Los totales territoriales son suma de numeradores sobre suma de denominadores reportados. Se excluyen los reportes de un prestador en un periodo con numerador mayor que el denominador, porque no son posibles; cada cifra indica cuántos se excluyeron.

### Tasa oficial de reclamos en salud

`reclamos_tasa_oficial`

Tasa publicada por la Supersalud en su informe mensual.

- **Unidad:** reclamos por 10.000 afiliados (acumulado del año). **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 10.000
- **Numerador:** Reclamos en salud del año corrido
- **Denominador:** Promedio de afiliados del año corrido
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2026-08 (último corte 2026-08-31).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)
- **Notas:** Excluye EPS indígenas. Acumulada, sin anualizar.

### Experiencia global con la EPS (encuesta nacional)

`encuesta_eps_experiencia_global`

Distribución de respuestas sobre la experiencia global con la EPS en los últimos seis meses.

- **Unidad:** %. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Porcentaje publicado en el informe (el informe no entrega los conteos)
- **Numerador:** Usuarios que eligieron cada respuesta
- **Denominador:** Usuarios encuestados de la EPS
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia.
- **Desglose:** EPS; el total es la fila con `eps` vacío. Categoría (Bueno, Malo, Muy bueno, Muy malo, Ni bueno ni malo); sin fila de total en este indicador.
- **Serie:** 2025 (último corte 2025-12-31).
- **Fuente:** `minsalud_pdf`. [Fuente (sin ficha técnica oficial)](https://www.minsalud.gov.co)
- **Notas:** Es sobre EPS, no sobre IPS; sin desagregación para Medellín ni Antioquia.

### Usuarios que recomendarían su EPS (encuesta nacional)

`encuesta_eps_recomendaria`

Porcentaje que sí recomendaría su EPS.

- **Unidad:** %. **Sentido:** Más alto es mejor.
- **Fórmula:** Porcentaje publicado en el informe (el informe no entrega los conteos)
- **Numerador:** Usuarios que sí recomendarían su EPS
- **Denominador:** Usuarios encuestados de la EPS
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia.
- **Desglose:** EPS; el total es la fila con `eps` vacío.
- **Serie:** 2025 (último corte 2025-12-31).
- **Fuente:** `minsalud_pdf`. [Fuente (sin ficha técnica oficial)](https://www.minsalud.gov.co)
- **Notas:** Es sobre EPS, no sobre IPS; sin desagregación para Medellín ni Antioquia.

### Reclamos contra EPS

`reclamos_eps_total`

Reclamos contra EPS radicados ante la Supersalud en el semestre. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Reclamos en salud
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)

### Reclamos contra EPS: tasa por 10.000 afiliados

`reclamos_eps_total_tasa`

Reclamos contra EPS del semestre por cada 10.000 afiliados. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos por 10.000 afiliados (semestre). **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 10.000
- **Numerador:** Reclamos en salud del semestre
- **Denominador:** Afiliados BDUA
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)
- **Notas:** El denominador es la foto más reciente de la BDUA, posterior al semestre de los reclamos. No se calcula con menos de 1.000 afiliados.

### Reclamos por EPS

`reclamos_por_eps`

Reclamos por EPS radicados ante la Supersalud en el semestre. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Reclamos en salud
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** EPS; sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)

### Reclamos por EPS: tasa por 10.000 afiliados

`reclamos_por_eps_tasa`

Reclamos por EPS del semestre por cada 10.000 afiliados. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos por 10.000 afiliados (semestre). **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 10.000
- **Numerador:** Reclamos en salud del semestre
- **Denominador:** Afiliados BDUA
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** EPS; sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)
- **Notas:** El denominador es la foto más reciente de la BDUA, posterior al semestre de los reclamos. No se calcula con menos de 1.000 afiliados.

### Reclamos por macromotivo

`reclamos_por_macromotivo`

Reclamos por macromotivo radicados ante la Supersalud en el semestre. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Reclamos en salud
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (BARRERAS EN EL ACCESO A TECNOLOGÍAS Y SERVICIOS DE SALUD Y OTROS ELEMENTOS COMPLEMENTARIOS PARA LA ATENCIÓN DEL USUARIO, INSATISFACCIÓN DEL USUARIO CON EL PROCESO ADMINISTRATIVO, INSATISFACCIÓN RELACIONADA CON INFRAESTRUCTURA Y LOGÍSTICA, INSATISFACCIÓN RELACIONADA CON LA ATENCIÓN EN SALUD); sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)

### Reclamos por macromotivo: tasa por 10.000 afiliados

`reclamos_por_macromotivo_tasa`

Reclamos por macromotivo del semestre por cada 10.000 afiliados. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos por 10.000 afiliados (semestre). **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 10.000
- **Numerador:** Reclamos en salud del semestre
- **Denominador:** Afiliados BDUA
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (BARRERAS EN EL ACCESO A TECNOLOGÍAS Y SERVICIOS DE SALUD Y OTROS ELEMENTOS COMPLEMENTARIOS PARA LA ATENCIÓN DEL USUARIO, INSATISFACCIÓN DEL USUARIO CON EL PROCESO ADMINISTRATIVO, INSATISFACCIÓN RELACIONADA CON INFRAESTRUCTURA Y LOGÍSTICA, INSATISFACCIÓN RELACIONADA CON LA ATENCIÓN EN SALUD); sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)
- **Notas:** El denominador es la foto más reciente de la BDUA, posterior al semestre de los reclamos. No se calcula con menos de 1.000 afiliados.

### Reclamos por motivo general

`reclamos_por_motivo`

Reclamos por motivo general radicados ante la Supersalud en el semestre. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Reclamos en salud
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (12 valores en diccionario.json); sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)

### Reclamos por motivo general: tasa por 10.000 afiliados

`reclamos_por_motivo_tasa`

Reclamos por motivo general del semestre por cada 10.000 afiliados. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos por 10.000 afiliados (semestre). **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 10.000
- **Numerador:** Reclamos en salud del semestre
- **Denominador:** Afiliados BDUA
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (12 valores en diccionario.json); sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)
- **Notas:** El denominador es la foto más reciente de la BDUA, posterior al semestre de los reclamos. No se calcula con menos de 1.000 afiliados.

### Reclamos por EPS y macromotivo

`reclamos_eps_macromotivo`

Reclamos por EPS y macromotivo radicados ante la Supersalud en el semestre. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Reclamos en salud
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Medellín.
- **Desglose:** EPS; sin fila de total en este indicador. Categoría (BARRERAS EN EL ACCESO A TECNOLOGÍAS Y SERVICIOS DE SALUD Y OTROS ELEMENTOS COMPLEMENTARIOS PARA LA ATENCIÓN DEL USUARIO, INSATISFACCIÓN DEL USUARIO CON EL PROCESO ADMINISTRATIVO, INSATISFACCIÓN RELACIONADA CON INFRAESTRUCTURA Y LOGÍSTICA, INSATISFACCIÓN RELACIONADA CON LA ATENCIÓN EN SALUD); sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)

### Reclamos por EPS y macromotivo: tasa por 10.000 afiliados

`reclamos_eps_macromotivo_tasa`

Reclamos por EPS y macromotivo del semestre por cada 10.000 afiliados. Reclamos contra EPS de los regímenes contributivo y subsidiado, sin EPS indígenas.

- **Unidad:** reclamos por 10.000 afiliados (semestre). **Sentido:** Más bajo es mejor.
- **Fórmula:** numerador / denominador × 10.000
- **Numerador:** Reclamos en salud del semestre
- **Denominador:** Afiliados BDUA
- **Privacidad:** Se oculta si el numerador o el denominador están entre 1 y 4.
- **Territorios:** Medellín.
- **Desglose:** EPS; sin fila de total en este indicador. Categoría (BARRERAS EN EL ACCESO A TECNOLOGÍAS Y SERVICIOS DE SALUD Y OTROS ELEMENTOS COMPLEMENTARIOS PARA LA ATENCIÓN DEL USUARIO, INSATISFACCIÓN DEL USUARIO CON EL PROCESO ADMINISTRATIVO, INSATISFACCIÓN RELACIONADA CON INFRAESTRUCTURA Y LOGÍSTICA, INSATISFACCIÓN RELACIONADA CON LA ATENCIÓN EN SALUD); sin fila de total en este indicador.
- **Serie:** 2025-S2 a 2026-S1 (último corte 2026-06-30).
- **Fuente:** `supersalud_reclamos`. [Fuente (sin ficha técnica oficial)](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas)
- **Notas:** El denominador es la foto más reciente de la BDUA, posterior al semestre de los reclamos. No se calcula con menos de 1.000 afiliados.

## Indicadores: Contexto de oferta

### IPS habilitadas (prestadores)

`reps_prestadores_ips`

Prestadores de tipo IPS con al menos una sede habilitada.

- **Unidad:** prestadores. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de prestadores
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (Mixta, Privada, Pública); el total es la fila con `categoria` vacío.
- **Serie:** 2026-03 (último corte 2026-03-12).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)

### Sedes de IPS habilitadas

`reps_sedes_ips`

Sedes habilitadas de prestadores de tipo IPS.

- **Unidad:** sedes. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de sedes
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (Mixta, Privada, Pública); el total es la fila con `categoria` vacío.
- **Serie:** 2026-03 (último corte 2026-03-12).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)

### Prestadores de transporte especial de pacientes

`reps_prestadores_transporte`

Prestadores habilitados como transporte especial de pacientes.

- **Unidad:** prestadores. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de prestadores
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (Mixta, Privada, Pública); el total es la fila con `categoria` vacío.
- **Serie:** 2026-03 (último corte 2026-03-12).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)

### Sedes de transporte especial de pacientes

`reps_sedes_transporte`

Sedes habilitadas de transporte especial de pacientes.

- **Unidad:** sedes. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de sedes
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (Mixta, Privada, Pública); el total es la fila con `categoria` vacío.
- **Serie:** 2026-03 (último corte 2026-03-12).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)

### Capacidad instalada por tipo

`capacidad_instalada`

Capacidad instalada declarada en el REPS, por grupo y descripción.

- **Unidad:** unidades. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de unidades
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** Categoría (63 valores en diccionario.json); sin fila de total en este indicador.
- **Serie:** 2022-11 (último corte 2022-11-05).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)
- **Notas:** Corte de 2022.

### Camas declaradas

`camas_total`

Suma de las capacidades del grupo CAMAS del REPS.

- **Unidad:** camas. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de camas
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2022-11 (último corte 2022-11-05).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)
- **Notas:** Corte de 2022.

### Camas de cuidado intensivo

`camas_cuidado_intensivo`

Capacidades del grupo CAMAS cuya descripción indica cuidado intensivo (adulto, pediátrico, neonatal y quemados).

- **Unidad:** camas. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de camas
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2022-11 (último corte 2022-11-05).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)
- **Notas:** Corte de 2022.

### Ambulancias declaradas

`ambulancias`

Ambulancias básicas y medicalizadas declaradas en el REPS.

- **Unidad:** ambulancias. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de ambulancias
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2022-11 (último corte 2022-11-05).
- **Fuente:** `reps_datos_abiertos`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/c36g-9fc2)
- **Notas:** Corte de 2022.

## Indicadores: Denominadores: población y afiliados

### Población proyectada

`poblacion`

Proyección de población del DANE (CNPV 2018).

- **Unidad:** habitantes. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Proyección publicada por el DANE, área total
- **Numerador:** Número de habitantes
- **Denominador:** No aplica
- **Privacidad:** No se oculta: cifras de oferta, población o porcentajes publicados sin conteos.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** ninguno.
- **Serie:** 2018 a 2026 (último corte 2026-06-30).
- **Fuente:** `dane_poblacion`. [Fuente (sin ficha técnica oficial)](https://www.dane.gov.co/index.php/estadisticas-por-tema/demografia-y-poblacion/proyecciones-de-poblacion)

### Afiliados al sistema de salud (BDUA)

`afiliados_bdua`

Afiliados contributivos y subsidiados registrados en la BDUA por municipio de afiliación.

- **Unidad:** afiliados. **Sentido:** Sin juicio de valor: no lleva semáforo.
- **Fórmula:** Conteo directo a partir de la fuente
- **Numerador:** Número de afiliados
- **Denominador:** No aplica
- **Privacidad:** Se oculta un conteo entre 1 y 4.
- **Territorios:** Colombia, Antioquia, Medellín.
- **Desglose:** EPS; el total es la fila con `eps` vacío.
- **Serie:** 2026-11 a 2026-12 (último corte 2026-12-06).
- **Fuente:** `adres_bdua`. [Fuente (sin ficha técnica oficial)](https://www.datos.gov.co/d/tq4m-hmg2)

## No disponible como dato abierto

| Qué | Mensaje | Alternativa |
|---|---|---|
| CRUE Medellín: regulación y traslados | No disponible como dato abierto | [Notas de prensa de la Alcaldía](https://www.medellin.gov.co/es/sala-de-prensa/noticias/accidentes-de-transito-son-la-principal-causa-de-atencion-de-emergencias-en-medellin-con-1-188-casos-solo-en-enero/) |
| Atención prehospitalaria posterior a 2022 | No disponible como dato abierto | [Análisis de situación de salud de emergencias, 2005–2020 (PDF)](https://www.medellin.gov.co/es/wp-content/uploads/2023/06/emergencias-y-desastres.pdf) |
| Servicios habilitados de urgencias, hospitalización y UCI | No disponible como dato abierto | [Consulta en el portal del REPS](https://prestadores.minsalud.gov.co/habilitacion/) |
| Porcentaje de defunciones en institución de salud en Medellín | No disponible en los cuadros públicos | [Microdatos del DANE (descarga manual)](https://microdatos.dane.gov.co/index.php/catalog/915) |
| Mortalidad perinatal por municipio de residencia | No disponible como indicador publicado | [Libro de indicadores de la Secretaría de Salud (PDF)](https://www.medellin.gov.co/es/wp-content/uploads/2026/02/Libro-de-indicadores-SSM-2.pdf) |
| Encuesta de satisfacción para Medellín | No disponible: la muestra no desagrega por municipio | [Informe nacional de la encuesta (PDF)](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/informe-encuesta-satisfaccion-2025.pdf) |
| Ranking de IPS 2025 por institución | No disponible como dato abierto: el informe no lista las IPS y el tablero no entregó valores de 2025 por institución | [Tablero e informe del Ministerio de Salud](https://minsalud.gov.co/salud/prestacion-servicios/Paginas/ranking-ips.aspx) |
