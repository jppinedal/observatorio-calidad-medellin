# Inventario de datos

**Observatorio ciudadano de calidad de la atención hospitalaria, Medellín (05001)**
Fase 0 · verificado el **29 de noviembre de 2026** · estado: **aprobado** con las recomendaciones de la sección 5. Las correcciones halladas al construir el ETL van marcadas como «Corrección» o «Ampliación».

Leyenda: ✅ utilizable y automatizable · ⚠️ utilizable con condiciones · ❌ no disponible o no automatizable.

Todas las cifras de este documento salen de **pruebas de acceso**. Sirven para demostrar que el dato existe y se puede filtrar; no están validadas para publicación.

---

## 1. Resumen

| ID | Fuente | Último corte visto | Filtra Medellín | Granularidad | Estado |
|---|---|---|---|---|---|
| F01 | SISPRO MOCA, indicadores Res. 256 | 30-sep-2026 (experiencia); mar-2026 (caídas); dic-2025 (reingreso) | Sí, `05001` | IPS, EAPB, municipio, depto., país | ⚠️ |
| F02 | Resolución 256 y fichas técnicas | feb-2016 / abr-2017 | No aplica | Norma | ✅ |
| F03 | SISPRO «Descarga total» Res. 256 | Lista de seguridad hasta dic-2024 | — | — | ❌ |
| F04 | datos.gov.co, Clicsalud indicadores IPS | dic-2021 | Sí, `5001` | IPS | ⚠️ solo histórico |
| F05 | Supersalud, base de reclamos en salud | 30-jun-2026 | Sí, `05001` | Registro individual (se agrega) | ✅ |
| F06 | Supersalud, informe mensual de reclamos | ago-2026 | Sí, capital | Capital, depto., EPS | ✅ |
| F07 | datos.gov.co `36n3-fsjh` (PQRD de ejemplo) | — | — | — | ❌ HTTP 404 |
| F08 | ADRES, afiliados BDUA | foto del 28-nov-2026 | Sí, por nombre | EPS, municipio | ✅ |
| F09 | REPS en datos.gov.co, sedes | 12-mar-2026 | Sí, `05001` | Sede | ✅ sin servicios ni camas |
| F10 | REPS en datos.gov.co, capacidad instalada | 5-nov-2022 | Sí, por nombre | Sede | ⚠️ desactualizado |
| F11 | Portal REPS (servicios y capacidad por sede) | al día | Sí | Sede | ❌ pide inicio de sesión |
| F12 | DANE EEVV, cuadros en Excel | 2025 definitivo; 2026 preliminar (ene–jul) | Sí, `05001` | Municipio, causa 6/67 | ✅ |
| F13 | DANE EEVV, microdatos | 2025 (29-sep-2026) | — | Registro individual | ❌ reCAPTCHA |
| F14 | DANE, proyecciones de población | 2018–2042 (act. 30-jul-2025) | Sí, `05001` | Municipio, área | ✅ |
| F15 | MEData, mortalidad | dic-2021 | Solo Medellín | Comuna | ⚠️ |
| F16 | MEData, atención prehospitalaria | dic-2022 | Solo Medellín | Comuna | ⚠️ |
| F17 | GIS Alcaldía, mortalidad por comuna | 2022 | Solo Medellín | Comuna | ✅ histórico |
| F18 | GIS Alcaldía, límites de comunas | — | Solo Medellín | Polígonos | ✅ |
| F19 | CRUE Medellín (notas de prensa) | ene-2026 (verificado) | Solo Medellín | Ciudad | ❌ no es dato abierto |
| F20 | MinSalud, encuesta de satisfacción 2025 | informe 2025 | **No** | País, región, EPS | ⚠️ |
| F21 | MinSalud, evaluación de actores 2025 | datos 2023–2024 | **No** | Depto., EPS | ⚠️ |
| F22 | MinSalud y Supersalud, Ranking IPS 2025 | 31-dic-2025 | Sí, en el tablero | IPS | ⚠️ |
| F23 | Secretaría de Salud, libro de indicadores 2025 | mortalidad 2023; camas jun-2024 | Sí | Ciudad, comuna | ⚠️ solo validación |

---

## 2. Cobertura por dimensión (lista ajustada a las fichas)

Valores de prueba en el último periodo con datos para Medellín. «n» es el número de IPS de Medellín que reportan. **Med / Ant / Col** = Medellín / Antioquia / Colombia, calculados como Σnumerador ÷ Σdenominador × factor.

### 2.1 Seguridad y efectividad (F01)

| Ficha | Indicador | Unidad | Periodo | Med | Ant | Col | n |
|---|---|---|---|---|---|---|---|
| P.2.14 | Reingreso hospitalario en menos de 15 días | por 1.000 egresos | dic-2025 | 24,79 | 20,99 | 26,89 | 82 |
| P.2.13 | Reingreso a urgencias en menos de 72 h | % | dic-2025 | 1,05 | 0,93 | 0,99 | 61 |
| P.2.6 | Caídas en hospitalización | por 1.000 | mar-2026 | 0,86 | 0,81 | 0,36 | 494 |
| P.2.7 | Caídas en urgencias | por 1.000 | mar-2026 | 12,11 | 6,25 | 1,07 | 495 |
| P.2.8 | Caídas en consulta externa | por 1.000 | mar-2026 | 0,03 | 0,02 | 0,02 | 2.041 |
| P.2.9 | Caídas en apoyo diagnóstico | por 1.000 | mar-2026 | 0,01 | 0,01 | 0,02 | 1.681 |
| P.2.10 | Eventos adversos por medicamentos, hospitalización | % | mar-2026 | 0,56 | 0,42 | 0,21 | 494 |
| P.2.11 | Eventos adversos por medicamentos, urgencias | % | mar-2026 | 0,13 | 0,11 | 0,37 | 495 |
| P.2.12 | Úlceras por presión | por 1.000 | mar-2026 | 1,25 | 0,99 | 0,42 | 494 |
| P.2.15 | Cancelación de cirugía | % | sep-2026 | 2,18 | 1,80 | 1,70 | 54 |
| P.1.7 | Reingreso por IRA en menores de 5 años | % | dic-2025 | 4,92 | 3,54 | 3,52 | 21 |
| P.1.3 | Partos por cesárea | % | jun-2026 | 43,35 | 42,17 | 53,84 | 24 |
| P.1.4 | Mortalidad perinatal (por IPS de atención) | por 1.000 | jun-2026 | 13,41 | 12,75 | 14,80 | 25 |
| P.3.10 | Espera en urgencias, Triage II | minutos | sep-2026 | 25,26 | 23,24 | 24,72 | 23 |
| P.3.1 | Cita de medicina general | días | sep-2026 | 8,13 | 6,48 | 3,84 | 133 |
| P.3.2 | Cita de odontología general | días | sep-2026 | 6,49 | 5,39 | 3,04 | 79 |
| P.3.3 | Cita de medicina interna | días | sep-2026 | 16,32 | 13,32 | 12,56 | 48 |
| P.3.4 | Cita de pediatría | días | sep-2026 | 10,66 | 8,58 | 6,68 | 41 |
| P.3.5 | Cita de ginecología | días | sep-2026 | 12,35 | 11,05 | 10,96 | 44 |
| P.3.6 | Cita de obstetricia | días | sep-2026 | 17,82 | 14,75 | 8,69 | 20 |
| P.3.7 | Cita de cirugía general | días | sep-2026 | 9,60 | 8,66 | 10,84 | 25 |

Ajustes frente a la lista pedida:

- **«Tasa de caídas»** son cuatro indicadores, uno por servicio. No hay una tasa única oficial.
- **«Eventos adversos»** no existe como tasa general. La Res. 256 mide los relacionados con medicamentos (P.2.10, P.2.11), además de caídas y úlceras por presión.
- **Infecciones asociadas a dispositivos** (P.2.1 a P.2.3) solo llegan a 2021. Propongo excluirlas.
- **«Oportunidad de citas»**: por IPS sí hay Medellín. Por EPS (E.3.1) el municipio aparece como «-1 No definido», así que no se puede filtrar.
- Las fichas dicen periodicidad **semestral** en las que revisé (P.2.6, P.2.14, P.3.10, P.3.14, P.3.15), pero SISPRO publica varios cortes **trimestrales**.

> ⚠️ **Salto de serie en 2025.** Caídas en hospitalización, total país: 3,81 por 1.000 en dic-2024 y 0,41 en mar-2025 (el denominador pasa de 1,0 a 8,9 millones). Reingreso a 15 días: 16,44 en dic-2024, 23,31 en jun-2025 y 26,89 en dic-2025. No encontré una explicación oficial. No se deben unir en una misma línea los datos anteriores y posteriores a 2025.
>
> **Ampliación (ETL):** al recorrer las series completas, el denominador nacional también cambia de escala en P.2.7 a P.2.13 y en P.1.7. Cirugía cancelada, cesárea, mortalidad perinatal, Triage II y satisfacción no muestran ese salto. Además hay cortes atípicos en P.2.10 (sep-2023, mar-2024), P.2.11 (dic-2024), cita de medicina general (sep-2025) y recomendación (sep-2024). El catálogo marca todo esto.
>
> **Corrección (ETL):** parte de esas cifras venía de reportes imposibles, con numerador mayor que el denominador. Desde el 29 de noviembre de 2026 se excluyen de las proporciones, así que los totales publicados difieren de los de esta sección, que son los de SISPRO sin filtrar. Con la exclusión, los cortes atípicos de P.2.10 y P.2.11 desaparecen y el catálogo ya no los marca; el salto de 2025 se mantiene (caídas en hospitalización, país: 3,32 en dic-2024 y 0,39 en mar-2025).

### 2.2 Mortalidad

| Indicador | Fuente | Último dato | Med | Ant | Col | Estado |
|---|---|---|---|---|---|---|
| General y grandes causas (OPS 6/67), por residencia | F12 + F14 | 2025 def.: 17.003 muertes en Medellín; ene–jul 2026 pr: 10.321 | Sí | Sí | Sí | ✅ |
| Infantil (por 1.000 nacidos vivos) | F01, entidades territoriales | sep-2026: 8,10 / 8,92 / 9,89 | Sí | Sí | Sí | ⚠️ confirmar ventana de cálculo |
| Materna | F01 (hasta 2024) y dataset `22wy-39ih` de la Gobernación (hasta 2025) | 2025: 5 casos en Medellín; 2023 y 2024: menos de 5 | Sí | Sí | Solo F01 | ⚠️ regla n < 5 |
| Perinatal por IPS | F01 (P.1.4) | jun-2026 | Sí | Sí | Sí | ✅ es por sitio de atención |
| Perinatal por residencia | F12 (fetales 2025: 549 en Medellín) | 2025 | — | — | — | ❌ los cuadros revisados no dan el indicador armado |
| % de defunciones en institución de salud | F12 cuadros 2 y 6 | 2025 | **No** | Sí | Sí | ❌ para Medellín |
| Tasa por comuna, total | F17 | 2022 | Comuna | — | — | ⚠️ |
| Por comuna y 6 grandes grupos | F15 | 2021 | Comuna | — | — | ⚠️ |

### 2.3 Urgencias y traslados

| Elemento | Situación |
|---|---|
| Res. 256 para Transporte Especial de Pacientes | La única ficha revisada que dice aplicar también a transporte es **satisfacción global (P.3.14)**; las demás que mencionan el transporte lo excluyen. En sep-2026, 6 de las 15 sedes de transporte de Medellín en REPS reportan (2.530 respuestas). Una reporta además cita de medicina general. |
| Atención prehospitalaria | F16: abierto, pero **termina en dic-2022** y tiene problemas de calidad (ver F16). |
| CRUE | **No disponible como dato abierto.** No hallé dataset en datos.gov.co ni en MEData. Alternativas: notas de la Alcaldía (F19) y PDF de análisis de situación 2005–2020. |
| Triage II | Ver 2.1. |

### 2.4 Percepción y experiencia

| Indicador | Fuente | Último dato (Med / Ant / Col) | Estado |
|---|---|---|---|
| Satisfacción global en la IPS (P.3.14) | F01 | sep-2026: 94,44 / 94,86 / 96,23 % (493 IPS) | ✅ |
| Recomendaría su IPS (P.3.15) | F01 | sep-2026: 96,33 / 96,72 / 97,48 % (493 IPS) | ✅ |
| Reclamos por 10.000 afiliados, por EPS y motivo | F05 + F08; control con F06 | Informe oficial, Medellín ene–ago 2026: 122.811 reclamos, tasa 426,4 | ✅ |
| Encuesta nacional de satisfacción | F20 | Solo país, región y EPS | ⚠️ sin Medellín |
| Ranking de IPS | F22 | 2025: 539 IPS de Medellín | ⚠️ |

### 2.5 Contexto de oferta (REPS)

| Elemento | Situación |
|---|---|
| IPS habilitadas | ✅ F09: 676 prestadores IPS y 1.200 sedes (mar-2026). El libro F23 reporta 1.106 en jun-2025 (al parecer cuenta sedes; sin confirmar). |
| Servicios de urgencias, hospitalización y UCI | ❌ Sin dataset nacional abierto. Están en el portal REPS, tras un inicio de sesión (F11). |
| Camas | ⚠️ F10: 6.280 en Medellín (nov-2022). F23: 7.736 (jun-2024), con restricción de reproducción. |

---

## 3. Ficha de cada fuente

### F01. SISPRO MOCA, indicadores Res. 256 ⚠️

| Campo | Valor |
|---|---|
| URL | <https://rssvr2.sispro.gov.co/IndicadoresMOCA/Resolucion256-2016.aspx> (desde `http://` redirige a `https://`) |
| Formato | La página ya no es un reporte descargable: enlaza **8 informes públicos de Power BI** (dominio × actor) |
| API | No documentada. Los mismos puntos que usa el visor: `modelsAndExploration`, `conceptualschema` y `querydata` en `wabi-paas-1-scus-api.analysis.windows.net` |
| Último corte | Según informe, ver sección 2. Modelos refrescados entre abr y nov de 2026 (la mayoría, sep–nov) |
| Periodicidad | Trimestral o semestral según indicador |
| Filtro Medellín | `CodMunicipio = '05001'`, `CodDepto = '05'`. No funciona en la oportunidad de citas por EPS |
| Granularidad | IPS (código de 12 dígitos), EAPB, municipio, departamento, país; con numerador y denominador |
| Licencia | No declarada en la página de consulta. Términos de uso del portal sin revisar |
| Prueba | Esquema de los 8 modelos y consultas agregadas, correctas |

Observaciones: riesgo de que cambien las claves o el formato. El ETL debe leer los enlaces desde la página en cada corrida, validar y conservar el último dato bueno. El código de IPS cruza con REPS rellenando con ceros a 12 dígitos (comprobado con las sedes de transporte).

**Corrección (ETL):** el detalle «por IPS» incluye **profesionales independientes**, que son personas naturales con nombre. El ETL solo publica con nombre a las instituciones que el REPS confirma con NIT; los demás cuentan únicamente en los totales.

### F02. Resolución 256 de 2016 y fichas técnicas ✅

| Campo | Valor |
|---|---|
| URL | [Fichas](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/fichas-tecnicas-indicadores-resolucion-0256-2016.pdf) · [Resolución](https://www.minsalud.gov.co/Normatividad_Nuevo/Resoluci%C3%B3n%200256%20de%202016.pdf) |
| Formato / API | PDF / no |
| Último corte | Fichas de abril de 2017 (128 págs.); resolución de febrero de 2016 (28 págs.) |
| Periodicidad | Sin calendario |
| Filtro Medellín / granularidad | No aplica |
| Licencia | Documento oficial, sin aviso de licencia visto |
| Prueba | Descargadas; texto extraíble con pdfplumber |

Observaciones: base para `indicadores.json`. Una búsqueda rápida no mostró normas modificatorias, pero no revisé el normograma. El salto de 2025 obliga a confirmarlo.

### F03. SISPRO, «Descarga total» ❌

| Campo | Valor |
|---|---|
| URL | <https://rssvr2.sispro.gov.co/Resolucion256-2016Total/> |
| Formato / API | Página ASP.NET con lista de reportes / no |
| Último corte / periodicidad | La lista de seguridad llega al 4.º trimestre de 2024 |
| Filtro / granularidad | No verificable |
| Licencia | No declarada |
| Prueba | La portada responde; las 5 rutas de la lista que probé devuelven **HTTP 404** |

### F04. datos.gov.co, Clicsalud indicadores de IPS (`thui-g47e`) ⚠️

| Campo | Valor |
|---|---|
| URL | <https://www.datos.gov.co/resource/thui-g47e.json> |
| Formato / API | JSON / SODA |
| Último corte | 31-dic-2021 (dataset actualizado el 26-may-2022); 301.240 filas |
| Periodicidad | Declarada anual, detenida |
| Filtro Medellín | `codmunicipio = '5001'` |
| Granularidad | IPS, 9 indicadores |
| Licencia | CC BY-SA 4.0 |
| Prueba | Consultas correctas |

Observaciones: error de calidad, filas de Medellín repetidas bajo otros departamentos; filtrar también `departamento = 'Antioquia'`. Los demás datasets «Resolución 256» del portal son de hospitales sueltos (4 resultados para la búsqueda).

### F05. Supersalud, base de reclamos en salud ✅

| Campo | Valor |
|---|---|
| URL | Portal <https://mapas.supersalud.gov.co/arcgisportal/> · 2026-S1: `…/sharing/rest/content/items/dcb2f8d4db22408b82b91dea61359d84/data` |
| Formato | ZIP con TXT `;` (2026-S1: 69 MB comprimido, 812 MB); 2025-S1 en CSV de 767 MB |
| API | Búsqueda de ítems y descarga sí; el conteo por FeatureServer respondió **HTTP 500** |
| Último corte | 30-jun-2026 (publicado el 12-nov-2026) |
| Periodicidad | Semestral, unos 4 a 5 meses de rezago |
| Filtro Medellín | `afec_cod_mpio = '05001'` (municipio del afiliado) |
| Granularidad | Un registro por reclamo: EPS, motivo y muchos atributos del afiliado |
| Licencia | CC BY 4.0 |
| Prueba | 1.110.972 filas, 99.603 de Medellín |

Control: los totales nacionales mensuales coinciden con F06 (mayo difiere en 1). En Medellín, solo entidades contributivas y subsidiadas suman 92.464 frente a 93.157 del informe (0,7 %); con todas las entidades son 99.603. Contiene datos sensibles (edad, sexo, etnia, diagnóstico).

### F06. Supersalud, informe mensual de reclamos ✅

| Campo | Valor |
|---|---|
| URL | [Página de reportes](https://www.supersalud.gov.co/es-co/Paginas/Protecci%C3%B3n%20al%20Usuario/reportes-de-peticiones-quejas-reclamos-o-denuncias.aspx) (archivos en `docs.supersalud.gov.co`) |
| Formato / API | XLSX / no |
| Último corte / periodicidad | Agosto de 2026 / mensual |
| Filtro Medellín | Tabla por capitales, `05001` |
| Granularidad | Capital, departamento, EPS, macromotivo |
| Licencia | No declarada en el archivo |
| Prueba | Descargado, 2 hojas |

Método oficial: reclamos ÷ promedio de afiliados del año corrido × 10.000, **sin EPS indígenas**, acumulado y sin anualizar.

### F07. datos.gov.co `36n3-fsjh` ❌

| Campo | Valor |
|---|---|
| URL | <https://www.datos.gov.co/d/36n3-fsjh> |
| Formato / API | No disponible / no |
| Último corte / periodicidad | No disponible |
| Filtro / granularidad | No verificable |
| Licencia | No verificable |
| Prueba | **HTTP 404**; el identificador tampoco aparece en el catálogo |

De Supersalud solo hallé allí el esquema de publicación (`5d75-m65q`). Se reemplaza por F05 y F06.

### F08. ADRES, afiliados BDUA ✅

| Campo | Valor |
|---|---|
| URL | `tq4m-hmg2` (contributivo) y `d7a5-cnra` (subsidiado) en <https://www.datos.gov.co/resource/> |
| Formato / API | JSON / SODA |
| Último corte | Actualizados el 28-nov-2026 |
| Periodicidad | Mensual. **Sin columna de periodo**: el ETL debe guardar una foto por mes |
| Filtro Medellín | `dpr_nombre='ANTIOQUIA' and mnc_nombre='MEDELLIN'` (sin DIVIPOLA) |
| Granularidad | EPS, municipio, sexo, grupo de edad |
| Licencia | CC BY-SA 4.0 |
| Prueba | Medellín: 2.040.369 contributivo (incluye 14.808 en protección laboral) y 856.902 subsidiado |

Observaciones: los afiliados (2,9 millones) superan la población proyectada (2,53 millones). No mezclar tasas por afiliado con tasas por habitante. En subsidiado, `cantidad` es texto.

### F09. REPS en datos.gov.co, sedes (`c36g-9fc2`) ✅

| Campo | Valor |
|---|---|
| URL | <https://www.datos.gov.co/resource/c36g-9fc2.json> |
| Formato / API | JSON / SODA |
| Último corte / periodicidad | 12-mar-2026 / declarada anual |
| Filtro Medellín | `municipiosede = '05001'` |
| Granularidad | Sede (76.821 filas en el país) |
| Licencia | CC BY-SA 4.0 |
| Prueba | Medellín: IPS 1.200 sedes (676 prestadores); transporte especial 15 |

Observaciones: incluye documentos, correos y teléfonos, también de profesionales independientes; descargar solo columnas institucionales. Alternativa departamental: `b4dp-ximh` (Gobernación, mar-2025, 1.208 filas IPS en Medellín).

### F10. REPS en datos.gov.co, capacidad (`s2ru-bqt6`) ⚠️

| Campo | Valor |
|---|---|
| URL | <https://www.datos.gov.co/resource/s2ru-bqt6.json> |
| Formato / API | JSON / SODA |
| Último corte / periodicidad | 5-nov-2022 / declarada anual |
| Filtro Medellín | `upper(municipio) like 'MEDELL%'` |
| Granularidad | Sede y tipo de capacidad |
| Licencia | CC BY-SA 4.0 |
| Prueba | Medellín: 6.280 camas, 170 ambulancias |

Observación: incluye nombre del gerente y contactos; no extraerlos.

### F11. Portal REPS ❌ automatización

| Campo | Valor |
|---|---|
| URL | <https://prestadores.minsalud.gov.co/habilitacion/> |
| Formato / API | Formularios ASP.NET con exportación a Excel o texto / no |
| Último corte / periodicidad | Registro vivo |
| Filtro Medellín / granularidad | Departamento y municipio / sede y servicio |
| Licencia | No declarada |
| Prueba | Catálogos de servicios (Excel) y consolidado de capacidad de Antioquia: correctos. Sedes, servicios y capacidad detallada **redirigen a un inicio de sesión** |

Observaciones: la pantalla ofrece un acceso público de invitado. **No inicié sesión.** Usted puede descargar esos archivos a mano. El consolidado departamental no tiene municipio y trae en cero las columnas de cuidado intensivo, por lo que no lo considero fiable.

### F12. DANE EEVV, cuadros ✅

| Campo | Valor |
|---|---|
| URL | [Defunciones](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones/defunciones) (páginas anuales; archivos en `/files/operaciones/EEVV/`) |
| Formato / API | XLSX / no |
| Último corte | 2025 definitivo y 2026 preliminar (1-ene a 31-jul), publicados el 24-sep-2026 |
| Periodicidad | Preliminares varias veces al año; definitivas anuales |
| Filtro Medellín | Código `05001` |
| Granularidad | Municipio de residencia u ocurrencia; causa 6/67; edad y sexo |
| Licencia | Citar la fuente. Ver la advertencia de F13 |
| Prueba | Descargados defunciones 2025 y 2026 pr, fetales 2025 y nacimientos 2025 |

Observaciones: Medellín 2025, residencia: 17.003 defunciones y 17.279 nacimientos; ocurrencia: 20.624 defunciones. Sitio de la defunción y causas maternas, solo por departamento.

**Corrección (ETL):** los libros definitivos de 2019 a 2023 están protegidos con contraseña; no se abrieron. Las defunciones por causa se publican desde 2024.

### F13. DANE EEVV, microdatos ❌ automatización

| Campo | Valor |
|---|---|
| URL | Catálogos [2025 (915)](https://microdatos.dane.gov.co/index.php/catalog/915) y [2024 (878)](https://microdatos.dane.gov.co/index.php/catalog/878) |
| Formato | ZIP (no fetales 2025: 31,32 MB) |
| API | Catálogo sí; **la descarga exige reCAPTCHA** |
| Último corte / periodicidad | 2025, publicado el 29-sep-2026 / anual |
| Filtro / granularidad | Municipio / registro individual |
| Licencia | Exige cita y **prohíbe reproducir los datos en medios de acceso múltiple sin visto bueno escrito del DANE** |
| Prueba | Metadatos sí; archivo no descargado (no se evade el CAPTCHA) |

### F14. DANE, proyecciones de población ✅

| Campo | Valor |
|---|---|
| URL | <https://www.dane.gov.co/files/censo2018/proyecciones-de-poblacion/Municipal/PPED-AreaMun-2018-2042_VP.xlsx> |
| Formato / API | XLSX / no |
| Último corte / periodicidad | Actualizado el 30-jul-2025 / ocasional |
| Filtro / granularidad | `05001` / municipio y área; hay versión por sexo y edad |
| Licencia | Citar al DANE |
| Prueba | Medellín 2026: 2.526.795 habitantes |

### F15. MEData, mortalidad ⚠️

| Campo | Valor |
|---|---|
| URL | <https://medata.app.medellin.gov.co/sites/default/files/distribution/1-026-22-000161/defunciones.csv> |
| Formato / API | CSV (44 MB) y diccionario JSON / catálogo en `/data.json` |
| Último corte / periodicidad | Datos 2012–2021 / declarada anual |
| Filtro / granularidad | Residentes de Medellín / registro individual con comuna, barrio, IPS y grupo 6/67 |
| Licencia | CC BY-SA 4.0 |
| Prueba | 145.377 filas |

Observación: no vi una columna de sitio de defunción. «Signos y síntomas mal definidos» aparece escrito de dos formas.

### F16. MEData, atención prehospitalaria ⚠️

| Campo | Valor |
|---|---|
| URL | <https://medata.app.medellin.gov.co/sites/default/files/distribution/1-026-22-000299/atencion_situaciones_urgencias.csv> |
| Formato / API | CSV (34 MB) / catálogo `/data.json` |
| Último corte / periodicidad | ene-2018 a dic-2022 / declarada mensual |
| Filtro / granularidad | Medellín / registro individual con comuna y barrio |
| Licencia | CC BY-SA 4.0 |
| Prueba | 172.483 filas |

Calidad: estados «Duplicado» (20.612) y «Negativo»; columna `Finalización` con fechas mezcladas; texto mal codificado; 3 meses sin datos; 2022 salta de unas 16–21 mil filas anuales a 99.025. No es comparable entre años sin depurar y documentar.

Relacionados, no perfilados: morbilidad materna extrema (`1-026-22-000160`), hospitalización (`000126`) y observación de urgencias (`000128`).

### F17. GIS, mortalidad por comuna ✅ histórico

| Campo | Valor |
|---|---|
| URL | <https://www.medellin.gov.co/servidormapas/rest/services/salud_protec_soc/VC_Datos_Enfermedades/MapServer/3> |
| Formato / API | JSON y GeoJSON / ArcGIS REST |
| Último corte / periodicidad | 2012–2022 / anual |
| Filtro / granularidad | Medellín / comuna o corregimiento: casos y tasa por 100.000 |
| Licencia | Créditos a Secretaría de Salud y Planeación; sin licencia explícita |
| Prueba | 22 polígonos, incluido «sin información» (306 casos en 2022) |

### F18. GIS, límites de comunas ✅

| Campo | Valor |
|---|---|
| URL | <https://www.medellin.gov.co/servidormapas/rest/services/ServiciosCiudad/CartografiaBase/MapServer/11> |
| Formato / API | GeoJSON / ArcGIS REST |
| Último corte / periodicidad | Campo `fecha_actualizacion` / ocasional |
| Filtro / granularidad | 16 comunas, 5 corregimientos y 2 polígonos sin nombre |
| Licencia | No declarada |
| Prueba | 3,0 MB; conviene simplificar la geometría |

La búsqueda en el portal GeoMedellín respondió 401; esta capa es del servidor de mapas de la Alcaldía.

### F19. CRUE Medellín ❌ dato abierto

| Campo | Valor |
|---|---|
| URL | [Nota de la Alcaldía, enero 2026](https://www.medellin.gov.co/es/sala-de-prensa/noticias/accidentes-de-transito-son-la-principal-causa-de-atencion-de-emergencias-en-medellin-con-1-188-casos-solo-en-enero/) · [PDF 2005–2020](https://www.medellin.gov.co/es/wp-content/uploads/2023/06/emergencias-y-desastres.pdf) |
| Formato / API | HTML y PDF / no |
| Último corte / periodicidad | Nota del 23-feb-2026 / irregular |
| Filtro / granularidad | Medellín / ciudad |
| Licencia | No declarada |
| Prueba | Ambos descargados |

La app mostrará «No disponible como dato abierto» y el enlace, sin series construidas a partir de noticias.

### F20. Encuesta de satisfacción 2025 ⚠️

| Campo | Valor |
|---|---|
| URL | <https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/informe-encuesta-satisfaccion-2025.pdf> |
| Formato / API | PDF, 53 págs. / no |
| Último corte / periodicidad | Informe 2025 (PDF de jun-2026) / anual |
| Filtro Medellín | **No** |
| Granularidad | País, región, zona, régimen y EPS |
| Licencia | Sin aviso en el documento |
| Prueba | Tablas detectadas; los encabezados girados requieren limpieza manual |

Es sobre las **EPS**, no sobre las IPS. Excluye regímenes especiales y planes privados.

### F21. Evaluación y calificación de actores 2025 ⚠️

| Campo | Valor |
|---|---|
| URL | <https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/CA/sistema-evaluacion-calificacion-actores-2025.pdf> |
| Formato / API | PDF, 67 págs. / no |
| Último corte / periodicidad | Datos de 2023 y 2024, pese al «2025» / anual |
| Filtro Medellín | **No** |
| Granularidad | Departamento y EPS |
| Licencia | Sin aviso |
| Prueba | Tabla de reclamos por departamento extraída bien |

### F22. Ranking de IPS 2025 ⚠️

| Campo | Valor |
|---|---|
| URL | [Informe](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/VS/PSA/informe-ranquin-ips-2025.pdf) · [Página con tablero](https://minsalud.gov.co/salud/prestacion-servicios/Paginas/ranking-ips.aspx) |
| Formato | PDF de 146 págs. y tablero Power BI |
| API | No documentada (igual que F01) |
| Último corte / periodicidad | 31-dic-2025; tablero del 4-nov-2026 / anual |
| Filtro Medellín | `Municipio` en el tablero |
| Granularidad | Prestador: 539 en Medellín (2025), 547 (2024) |
| Licencia | Sin aviso |
| Prueba | Consulta al tablero correcta |

El PDF no lista las IPS (remite a anexos que no incluye). En el modelo vi columnas de insumos y resultados por prestador, **no** la categoría de clasificación.

**Corrección (ETL):** las variables que consulté después vienen **vacías para 2025**; solo 2024 trae valores, y son variables de un modelo, con nombres como «transpuesta». El ranking por IPS no se publica.

### F23. Libro de indicadores básicos 2025 ⚠️ solo validación

| Campo | Valor |
|---|---|
| URL | <https://www.medellin.gov.co/es/wp-content/uploads/2026/02/Libro-de-indicadores-SSM-2.pdf> |
| Formato / API | PDF, 102 págs. / no |
| Último corte | Mortalidad 2023; camas jun-2024; IPS jun-2025 |
| Periodicidad | Anual |
| Filtro / granularidad | Medellín / ciudad y comuna |
| Licencia | **Prohíbe la reproducción total o parcial sin autorización escrita** |
| Prueba | Descargado; hay páginas con texto entrecruzado |

Usarlo para contrastar cifras y enlazarlo, sin republicar sus tablas.

---

## 4. Riesgos y reglas para el ETL

1. **Datos personales.** F05, F15 y F16 son registros individuales (F09 y F10 traen contactos). Agregar en el momento, no guardar crudos en el repositorio y suprimir n < 5.
2. **Supresión complementaria.** Una celda suprimida no debe poder deducirse restando totales.
3. **Fuentes frágiles.** F01 y F22 dependen de puntos no documentados; F06 y F12 cambian de nombre de archivo en cada publicación.
4. **GitHub Actions sin probar.** Las pruebas se hicieron desde este equipo; algún servidor oficial podría bloquear a los ejecutores en el extranjero.
5. **Certificados y clientes.** Un subdominio de Supersalud (`portalazure`) tiene el certificado vencido; no es necesario. El `curl` de Git para Windows falló contra `medellin.gov.co`; Python funcionó.
6. **Tamaño.** F05 pasa de 800 MB descomprimido por semestre: leer por flujo.
7. **Comparabilidad.** Mostrar el corte de cada dato; no unir series a través de 2025; no comparar residencia con ocurrencia.
8. **Autorreporte.** En la Res. 256, las diferencias grandes pueden reflejar la forma de reportar. Mostrar siempre el aviso y el número de IPS.

---

## 5. Decisiones planteadas en la fase 0

| # | Decisión | Recomendación | En qué quedó |
|---|---|---|---|
| 1 | ¿Leer F01 y F22 por los puntos públicos no documentados de Power BI? | Sí, con validación y último dato válido | F01 se lee así; el ranking (F22) no se publica |
| 2 | Servicios y camas | Descarga manual suya desde el REPS a `data/manual/`; mientras tanto, «No disponible» y camas 2022 con su fecha | Aplicado; falta una muestra para escribir el lector |
| 3 | Mortalidad materna con n < 5 | Acumulado de 3 años (2023–2025: 11 casos) y suprimir el año suelto | Aplicado |
| 4 | Licencia del DANE | Publicar solo agregados con cita y pedir confirmación escrita al DANE antes del lanzamiento | Falta la autorización |
| 5 | Series antiguas (comuna 2022, APH 2022) | Mostrarlas con rótulo visible de antigüedad | Aplicado |
| 6 | Texto del encargo cortado en «2. **Seguridad y» | Reenviar las páginas y lo que seguía | Recibido completo |

## 6. Evidencia

Tamaño y SHA-256 de las descargas de archivo: [`evidencia/descargas-fase0.csv`](evidencia/descargas-fase0.csv). Las consultas a las API (F01, F04, F07–F10, F22) no generan archivo. Los crudos **no** se copiaron al proyecto.
