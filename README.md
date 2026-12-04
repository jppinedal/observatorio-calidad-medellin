# Observatorio ciudadano de calidad de la atención hospitalaria, Medellín

Proyecto del **Reto Datos Abiertos con IA** · Cátedra TI · Universidad Nacional de Colombia,
Sede Medellín · 2026.

Sitio estático y gratuito con indicadores de calidad de la atención hospitalaria en Medellín,
comparados con Antioquia y Colombia, hecho solo con datos abiertos oficiales. Muestra siempre
la fecha de corte. No inventa ni estima cifras: lo que no existe se dice, con la fuente
alternativa.

> Los indicadores de la Resolución 256 de 2016 son autorreportados por las IPS. Esto no es un
> ranking oficial. El sitio es ciudadano e independiente: no representa a ninguna entidad.

## Para quien evalúa

| Criterio | Dónde se responde |
|---|---|
| Uso del dato | [Fuentes y licencias](#fuentes-y-licencias), [Fechas de corte](#fechas-de-corte) y [Limpieza de los datos](#limpieza-de-los-datos) |
| Producto | [Producto en línea](#producto-en-línea) |
| Hallazgo | [Hallazgo](#hallazgo) |
| Calidad técnica | [Calidad técnica](#calidad-técnica) |
| README | [Correr en local](#correr-en-local) y [Cómo usamos la IA](#cómo-usamos-la-ia) |
| Buenas prácticas | [Datos personales](#datos-personales-ley-1581-de-2012), [Calidad técnica](#calidad-técnica) y [Cómo usamos la IA](#cómo-usamos-la-ia) |

## Producto en línea

**<https://observatorio-calidad-medellin.vercel.app>** (Vercel, plan gratuito).

- **Celular y computador.** El diseño se adapta desde 320 px de ancho hasta pantallas
  grandes, con modo claro y oscuro. Se revisó con ventanas de 320 a 1.920 px y con la
  herramienta de accesibilidad axe (reglas WCAG 2.2 AA, sin fallos en las páginas
  principales). No se probó en teléfonos físicos ni con lectores de pantalla.
- **Datos reales.** No hay datos de ejemplo: todo sale de fuentes oficiales y cada cifra
  muestra su periodo y su fecha de corte. Lo que no existe como dato abierto se dice, con la
  fuente alternativa.
- **Sin servidor propio.** Son archivos estáticos; los datos se actualizan una vez al mes
  (ver [Cómo se actualiza](#cómo-se-actualiza)).

## Hallazgo

**Pregunta:** ¿esperar una cita médica en Medellín toma más tiempo que en el resto del país?

**Respuesta, con cifras publicadas.** Sí, y la brecha es reciente. En el corte de septiembre
de 2026, las IPS de Medellín reportan para una cita de medicina general un promedio de
**8,13 días**, frente a **6,48** en Antioquia y **3,84** en Colombia: más del doble que el
país. De las siete especialidades que mide la Resolución 256, en seis Medellín espera más que
Colombia; solo en cirugía general espera menos.

| Cita de… (sep. 2026) | Medellín | Antioquia | Colombia |
|---|---:|---:|---:|
| Medicina general | 8,13 | 6,48 | 3,84 |
| Odontología general | 6,49 | 5,39 | 3,04 |
| Medicina interna | 16,32 | 13,32 | 12,56 |
| Pediatría | 10,66 | 8,58 | 6,68 |
| Ginecología | 12,35 | 11,05 | 10,96 |
| Obstetricia | 17,82 | 14,75 | 8,69 |
| Cirugía general | 9,60 | 8,66 | 10,84 |

Según la ficha técnica de la Resolución 256: días calendario entre que el usuario solicita una
cita de primera vez y la fecha que le asignan, sobre todas las citas que reportan las IPS (suma
de días ÷ número de citas).

**El patrón en el tiempo.** En medicina general, entre marzo de 2021 y junio de 2022 Medellín
rondaba el promedio nacional (de 3,2 a 4,1 días en Medellín y de 3,4 a 5,4 en Colombia). Desde
septiembre de 2022 queda por encima en todos los cortes menos uno: septiembre de 2025, cuando
la cifra nacional trae un pico de 9,91 días que parece atípico y que este sitio no corrige (la
ficha del indicador lo advierte). En Medellín la espera subió, con altibajos, de 4,26 días en
septiembre de 2022 a 8,13 en septiembre de 2026; su máximo fue 8,96 en diciembre de 2024.

**Qué aporta.** Los siete indicadores de citas, y los de seguridad y experiencia, salen de la
misma fuente oficial (SISPRO, Resolución 256) pero en informes separados; aquí se ven juntos,
con los mismos tres territorios, el mismo periodo y su fecha de corte. Por ejemplo, la satisfacción global con la
IPS es de 94,4 % en Medellín y de 96,2 % en Colombia (sep. 2026): una espera más larga
convive con una satisfacción casi igual.

**Cómo leerlo con cuidado.**

- Son cifras **autorreportadas** por las IPS (133 prestadores de Medellín en medicina
  general; solo 20 en obstetricia, así que esa cifra es menos estable).
- La satisfacción la miden las propias IPS entre quienes ya fueron atendidos: no prueba que
  esperar no importe.
- Los datos no explican la causa (más demanda, menos oferta o diferencias en cómo cada IPS mide
  la espera) y esto no es un ranking de instituciones.

Se ve en el sitio en [Seguridad y efectividad → Oportunidad de citas](https://observatorio-calidad-medellin.vercel.app/seguridad/?indicador=res256_p31_cita_medicina_general),
con la serie completa y su tabla.

## Qué muestra

| Página | Contenido |
|---|---|
| Inicio | Cifras principales de Medellín frente a Antioquia y Colombia, con semáforo |
| Seguridad y efectividad | Reingresos, caídas, eventos adversos, cesáreas, cirugías canceladas, urgencias y citas |
| Mortalidad | General, causas, infantil, materna, perinatal, muertes en instituciones y mapa por comunas |
| Urgencias y traslados | Espera en Triage II, reingreso a urgencias, transporte especial y atención prehospitalaria |
| Experiencia del usuario | Satisfacción, reclamos ante la Supersalud por EPS y motivo, y encuesta nacional sobre EPS |
| Buscador de IPS | Sedes registradas en el REPS, lo que reportan y su capacidad declarada |
| Metodología y fuentes | Cómo leer las cifras, fuentes, fichas, diccionario y descargas |

## Cómo leer las cifras

- **Totales.** En la Resolución 256 son la suma de numeradores dividida por la suma de
  denominadores de quienes reportaron. No son un agregado publicado por el Ministerio.
- **Reportes imposibles.** En las proporciones se excluye el reporte de un prestador en un
  periodo cuyo numerador supere al denominador, y cada cifra dice cuántos fueron. La regla no
  detecta otros errores.
- **Semáforo.** Compara Medellín con Colombia en el mismo periodo; hasta un 5 % de diferencia
  se lee como «similar». Es un criterio de este sitio. No se aplica a tasas sin ajuste por
  edad, a conteos ni a instituciones.
- **Privacidad.** Se ocultan los conteos de 1 a 4 y las celdas que permitirían deducirlos;
  los ceros se muestran. Con nombre propio solo aparecen instituciones. El buscador ofrece un
  enlace para buscar la dirección de una sede en Google Maps: solo al tocarlo se envía esa
  dirección a ese servicio.
- **Reclamos.** La tasa oficial es acumulada del año. La semestral la calcula este sitio con
  la foto más reciente de afiliados, y no se calcula para una EPS con menos de 1.000.
- **Comparaciones.** Las cifras preliminares se marcan. Cuando una serie cambia (en varios
  indicadores, en 2025) la línea se corta. No se comparan cifras por lugar de residencia con
  cifras por lugar de atención.

## Fuentes y licencias

| Fuente | Licencia |
|---|---|
| [SISPRO, Ministerio de Salud: indicadores de la Resolución 256 de 2016](https://rssvr2.sispro.gov.co/IndicadoresMOCA/Resolucion256-2016.aspx) | No declarada en la página de consulta |
| [DANE: Estadísticas Vitales](https://www.dane.gov.co/index.php/estadisticas-por-tema/salud/nacimientos-y-defunciones) | Uso con cita; redistribución pendiente de confirmación escrita |
| [DANE: proyecciones de población](https://www.dane.gov.co/index.php/estadisticas-por-tema/demografia-y-poblacion/proyecciones-de-poblacion) | Uso con cita |
| [Superintendencia Nacional de Salud: reclamos en salud](https://www.supersalud.gov.co/es-co/nuestra-entidad/cifras-y-estadisticas) | CC BY 4.0 (base de reclamos) |
| [ADRES: Base de Datos Única de Afiliados](https://www.datos.gov.co/d/tq4m-hmg2) | CC BY-SA 4.0 |
| [Ministerio de Salud: REPS en datos abiertos](https://www.datos.gov.co/d/c36g-9fc2) | CC BY-SA 4.0 |
| [Gobernación de Antioquia: mortalidad materna](https://www.datos.gov.co/d/22wy-39ih) | CC BY-SA 4.0 |
| [MEData: atención de urgencias en el sitio del evento](https://medata.app.medellin.gov.co) | CC BY-SA 4.0 |
| [Alcaldía de Medellín: servidor de mapas](https://www.medellin.gov.co/servidormapas/rest/services/salud_protec_soc/VC_Datos_Enfermedades/MapServer) | Créditos a Secretaría de Salud y Planeación; sin licencia explícita |
| [Ministerio de Salud: informes en PDF](https://www.minsalud.gov.co) | Sin aviso en los documentos |

Cita exigida por el DANE: «Fuente: Departamento Administrativo Nacional de Estadística:
www.dane.gov.co». Las licencias CC BY-SA piden atribuir y compartir las adaptaciones con la
misma licencia. Donde no hay licencia declarada, confírmela con la entidad antes de
redistribuir.

### Fechas de corte

Último corte de cada fuente, al 30 de noviembre de 2026. El flujo mensual los actualiza y el
sitio los muestra en **Metodología y fuentes → Fuentes**; el detalle está en
[`public/data/estado.json`](public/data/estado.json).

| Fuente | Último corte | Qué se toma |
|---|---|---|
| SISPRO, Resolución 256 | 30 sep 2026 | Indicadores por territorio e IPS, en cortes trimestrales |
| DANE, Estadísticas Vitales | 31 dic 2025 (definitivo) y 31 jul 2026 (preliminar) | Defunciones, grandes causas y muertes en instituciones |
| DANE, proyecciones de población | 30 jun 2026 | Población, denominador de las tasas |
| Superintendencia de Salud | 31 ago 2026 | Tasa oficial acumulada y reclamos de los semestres 2025-S2 y 2026-S1 |
| ADRES, BDUA | 28 nov 2026 | Afiliados por EPS (foto más reciente) |
| Ministerio de Salud, REPS (sedes) | 12 mar 2026 | Directorio de sedes de Medellín |
| Ministerio de Salud, REPS (capacidad) | 5 nov 2022 | Camas y ambulancias declaradas |
| Gobernación de Antioquia | 31 dic 2025 | Mortalidad materna |
| MEData | 31 dic 2022 | Atención prehospitalaria 2018–2022 |
| Alcaldía de Medellín, mapas | 31 dic 2022 | Comunas y mortalidad por comuna 2012–2022 |
| Ministerio de Salud, informes en PDF | 31 dic 2025 | Encuesta nacional sobre las EPS (2025) |

## Lo que no está disponible como dato abierto

| Dato | Dónde buscarlo |
|---|---|
| CRUE Medellín: regulación y traslados | Notas de prensa de la Alcaldía |
| Atención prehospitalaria posterior a 2022 | Análisis de situación de salud de emergencias (PDF) |
| Servicios habilitados de urgencias, hospitalización y UCI | Portal del REPS |
| Porcentaje de defunciones en institución de salud en Medellín | Microdatos del DANE (descarga manual) |
| Mortalidad perinatal por municipio de residencia | Libro de indicadores de la Secretaría de Salud |
| Encuesta de satisfacción para Medellín | Informe nacional de la encuesta |
| Ranking de IPS 2025 por institución | Tablero e informe del Ministerio de Salud |

Los enlaces están en la página de metodología y en [`data/indicadores.json`](data/indicadores.json).

## Limpieza de los datos

Lo que se hace con los datos antes de publicarlos, en el orden del [ETL](etl/README.md):

1. **Un solo esquema.** Cada fuente se traduce a la misma tabla larga (indicador, territorio,
   periodo, valor, numerador, denominador, unidad, fecha de corte, si es preliminar y su
   fuente) y se valida con pandera. Una fuente con columnas o tipos inesperados no se publica.
2. **Periodos y territorios.** SISPRO escribe el periodo como texto en varios formatos; se
   normaliza a `2026-09`, `2026-S1`, `2025` o `2023-2025`. Los territorios van por código
   DIVIPOLA (`05001`, `05`, `00`) y las comunas como `05001-C14`.
3. **Totales propios.** En la Resolución 256 el total es la suma de numeradores ÷ la suma de
   denominadores de quienes reportaron: pondera por citas, egresos o personas atendidas en
   lugar de promediar IPS.
4. **Reportes imposibles.** Se excluye el reporte de un prestador en un periodo si su numerador
   supera al denominador, evaluado sobre la suma de sus filas; cada cifra dice cuántos se
   excluyeron.
5. **Descargas incompletas.** Se descarta una extracción vacía, con columnas inesperadas o con
   menos de la mitad de las filas anteriores, y se conserva el último dato válido.
6. **Cifras que no se mezclan.** Las preliminares se marcan; la línea se corta donde una serie
   cambia de escala (en 2025, en varios indicadores); y no se comparan cifras por lugar de
   residencia con cifras por lugar de atención.
7. **Privacidad.** Supresión de conteos pequeños y solo instituciones con nombre (ver
   [Datos personales](#datos-personales-ley-1581-de-2012)).
8. **Lo que no se corrige.** No se rellenan huecos ni se corrigen valores atípicos: se
   muestra lo que publica la fuente y las fichas advierten de los cortes raros, como el
   nacional de septiembre de 2025 en las citas de medicina general. Las únicas cifras que se
   calculan aquí están en la [tabla de cifras calculadas](etl/README.md#cifras-calculadas-aquí).

## Datos personales (Ley 1581 de 2012)

El sitio no publica datos personales: **solo agregados**.

- Algunas fuentes abiertas (MEData, el mapa de la Alcaldía) publican un registro por evento. El
  ETL pide solo las columnas necesarias, las agrega en una carpeta temporal (`data/tmp/`) y la
  borra. Ningún registro individual se guarda ni se imprime.
- Se oculta toda celda con 1 a 4 casos, y la siguiente más pequeña si hiciera falta para que
  no se deduzca por resta. Los ceros se muestran.
- Con nombre propio solo aparecen instituciones que el REPS confirma como IPS o transporte
  especial con NIT. Los profesionales independientes, que son personas naturales, cuentan en
  los totales y nunca aparecen en el detalle. El directorio no trae teléfonos, correos ni
  documentos.
- El sitio no recoge datos de quienes lo usan: no tiene cuentas, formularios de envío ni
  analítica, y la búsqueda del buscador ocurre en el navegador. Solo guarda allí la preferencia
  de tema claro u oscuro.
- Pruebas automáticas comprueban la privacidad de lo que se publica, y el historial del
  repositorio se revisó antes de hacerlo público: cada nombre con código corresponde a una
  institución del directorio del REPS, y no hay claves ni correos reales.

## Cómo funciona

```mermaid
flowchart LR
  F[Fuentes oficiales] --> E[ETL en Python]
  E --> C[(data/cache<br/>último dato válido)]
  C --> P[public/data<br/>JSON, CSV y Parquet]
  P --> W[Sitio estático<br/>Next.js]
  W --> H[Vercel o Azure]
```

No hay servidor ni base de datos: el sitio son archivos estáticos. Los datos viven en el
repositorio y se actualizan con un flujo mensual de GitHub.

```
etl/                extractores, transformación y publicación
data/               catálogo, caché de cada fuente y estado
public/data/        lo que publica el ETL
src/                sitio web
scripts/            preparación de datos, compilación y servidor local
tests/              pruebas del ETL y de la documentación
docs/               inventario, diccionario y mantenimiento
.github/workflows/  pruebas, actualización y despliegue
```

## Calidad técnica

- **API desde el servidor.** Las APIs de las fuentes (SODA de datos.gov.co, el servidor de
  mapas de la Alcaldía, los informes de Power BI de SISPRO y los archivos del DANE y de la
  Supersalud) las consulta solo el ETL, en los servidores de GitHub Actions
  ([`etl/common/http.py`](etl/common/http.py)). El navegador nunca las llama: el sitio lee
  archivos JSON de su propio dominio y la política de seguridad lo impone
  (`connect-src 'self'` en [`vercel.json`](vercel.json)).
- **Caché.** Tres niveles. `data/cache/` guarda en Parquet el último dato válido de cada fuente
  y de ahí se publica si la fuente falla. `public/data/` son archivos estáticos ya calculados,
  sin consultas en vivo. Y las cabeceras HTTP dejan los archivos versionados de `/_next/static/`
  como inmutables por un año y revalidan `/data/` y `/fichas/` cada hora.
- **Manejo de errores.** El cliente reintenta hasta 4 veces con espera creciente ante errores
  429 y 5xx, limita cada petición a 180 s y escribe las descargas en un archivo temporal que
  renombra al terminar. Si una fuente falla, su caché no cambia, `data/estado_fuentes.json`
  anota el intento y el error (sin rutas locales) y el sitio sigue con el último dato válido,
  que se ve en **Metodología y fuentes → Fuentes**. Con la opción `--estricto`, el ETL
  termina con error si alguna fuente falla; en el flujo mensual queda como advertencia. En la web, lo ausente se muestra como «Sin dato», «Oculto» o «No
  disponible como dato abierto», y el buscador avisa si no puede cargar el directorio.
- **Llaves fuera del código.** La única llave es `SOCRATA_APP_TOKEN`, opcional: solo sube el
  límite de consultas. Se lee de una variable de entorno y en GitHub es un secreto de Actions.
  No hay ninguna en el repositorio (se revisó su historial antes de publicarlo) y `.gitignore`
  excluye los archivos `.env`. Los flujos piden permisos mínimos: solo el de actualización de
  datos puede escribir, y únicamente en el contenido.
- **Pruebas.** Al 3 de diciembre de 2026, 124 de Python (lectores, esquema, privacidad de lo
  publicado y que esta documentación coincida con el código y los datos) y 40 de la web. El
  flujo «Pruebas» las corre en cada cambio, y la compilación en Vercel corre las de la web.
- **Seguridad del sitio.** Cabeceras de producción (política de contenido restrictiva,
  `X-Frame-Options`, `nosniff`, `Referrer-Policy` y `Permissions-Policy`), iguales en los dos
  hostings; una prueba lo comprueba.
- **Sin base de datos.** No se usa Supabase ni otra base: los datos son archivos versionados,
  así que no hay tablas que proteger con RLS.

## Correr en local

### Sitio

Requiere Node 22 (22.12 o posterior) y no necesita llaves ni variables de entorno: los datos
ya vienen en `public/data/`.

```powershell
git clone https://github.com/jppinedal/observatorio-calidad-medellin.git
```

```powershell
cd observatorio-calidad-medellin
```

```powershell
npm ci
```

```powershell
npm run build
```

```powershell
npm run servir
```

Queda en `http://localhost:4317`, con las mismas cabeceras de producción. Para desarrollar,
con recarga automática:

```powershell
npm run dev
```

### Datos

Solo hace falta para volver a descargar las fuentes. Requiere Python 3.12. Opcionalmente,
defina `SOCRATA_APP_TOKEN` como variable de entorno para subir el límite de consultas a
datos.gov.co.

```powershell
py -3.12 -m venv .venv
```

```powershell
.venv\Scripts\python.exe -m pip install -r etl/requirements.txt
```

```powershell
.venv\Scripts\python.exe -m etl.run
```

Las opciones y los archivos que genera están en [`etl/README.md`](etl/README.md). Los
comandos son para Windows; en Linux o macOS el intérprete es `.venv/bin/python`.

### Pruebas

```powershell
.venv\Scripts\python.exe -m pytest
```

```powershell
npm test
```

```powershell
npm run tipos
```

```powershell
npm run lint
```

Las pruebas no usan la red. Comprueban los lectores, la privacidad de lo publicado, que el
diccionario coincida con los datos, que los enlaces, comandos, fuentes, páginas y ausencias
que cita esta documentación existan en el proyecto, y que los dos despliegues coincidan.

## Cómo se actualiza

| Flujo (`.github/workflows/`) | Cuándo | Qué hace |
|---|---|---|
| `ci.yml`, «Pruebas» | Cada push a `main` y cada pull request | Prueba la web y el ETL |
| `etl.yml`, «Actualización de datos» | Día 6 de cada mes y a mano | Corre el ETL y sus pruebas, compila la web con los datos nuevos, los guarda en `main` y publica |
| `azure.yml`, «Despliegue en Azure» | Cada push a `main`, tras la actualización y a mano | Publica en Azure, si está configurado |

Vercel publica por su cuenta cada cambio de `main`. Nada depende de funciones ni de tareas
programadas del hosting. Si una fuente falla, el sitio conserva su último dato válido y anota
el intento.

## Publicar

Se puede usar Vercel, Azure o los dos. Todo cabe en los planes gratuitos.

### Antes de publicar

1. **Licencia del DANE.** Falta la autorización escrita para redistribuir sus cifras. El
   repositorio es público desde el 30 de noviembre de 2026 con esa autorización pendiente:
   pídala cuanto antes y, mientras no llegue, no difunda el sitio.
2. **Correo en los commits.** En un repositorio público, el historial muestra el nombre y el
   correo de cada autor. Revise `git config user.name` y `git config user.email`; GitHub
   ofrece una dirección privada (Settings → Emails).
3. **Secretos.** El repositorio no lleva ninguno. Los de abajo se crean en GitHub.

### 1. Subir el repositorio a GitHub

1. En GitHub, cree un repositorio vacío (sin README ni `.gitignore`).
2. Conéctelo, cambiando `<usuario>` por su usuario:

```powershell
git remote add origin https://github.com/<usuario>/observatorio-calidad-medellin.git
```

```powershell
git push -u origin main
```

3. En la pestaña **Actions**, espere a que «Pruebas» termine bien.
4. Opcional: cree el secreto `SOCRATA_APP_TOKEN` (Settings → Secrets and variables →
   Actions). Sube el límite de consultas de datos.gov.co.
5. Ejecute a mano «Actualización de datos» (**Run workflow**) y revise su resumen: así se
   sabe si las fuentes responden desde los servidores de GitHub. Una fuente que falle deja
   una advertencia y conserva su dato anterior.

El flujo pide permiso de escritura en su propio archivo. Si su organización lo limita,
actívelo en Settings → Actions → General → Workflow permissions.

### 2. Vercel (plan Hobby)

El plan Hobby es para uso personal o no comercial, según los términos de Vercel.

1. Entre a [vercel.com](https://vercel.com) con su cuenta de GitHub.
2. **Add New → Project** e importe el repositorio.
3. No cambie la configuración: [`vercel.json`](vercel.json) define la instalación, la
   compilación y la carpeta publicada, y `package.json` fija Node 22.
4. **Deploy**. Desde entonces, cada cambio en `main` se publica.

**El commit mensual puede no publicarse.** En Hobby, Vercel solo despliega commits cuyo autor
sea el dueño de la cuenta, y el de la actualización lo firma `github-actions[bot]`. Si tras
una actualización no aparece un despliegue nuevo:

- En GitHub, Settings → Secrets and variables → Actions → **Variables**, cree
  `AUTOR_DE_DATOS` con la forma `Nombre <correo>`. Use la dirección privada de su cuenta de
  GitHub, la misma conectada a Vercel. El commit de datos quedará con usted como autor y el
  bot como quien lo confirma.
- O publique con Azure, que no tiene esa restricción.

### 3. Azure Static Web Apps (plan Free)

1. En el [portal de Azure](https://portal.azure.com), **Create a resource → Static Web App**.
2. Plan **Free**. En el origen del despliegue elija **Other**, para que Azure no cree su
   propio flujo.
3. Creado el recurso, en **Overview → Manage deployment token**, copie el token.
4. En GitHub, cree el secreto `AZURE_STATIC_WEB_APPS_API_TOKEN` con ese valor.
5. En **Actions → Despliegue en Azure**, **Run workflow**. La dirección del sitio aparece en
   el Overview del recurso.

Sin el secreto, el flujo solo avisa y termina. Para dejar de publicar en Azure, bórrelo.
[`staticwebapp.config.json`](staticwebapp.config.json) define cabeceras, la página de error y
la caché.

### Límites gratuitos

| | Vercel Hobby | Azure Free |
|---|---|---|
| Transferencia al mes | 100 GB | 100 GB |
| Tamaño y archivos | — | 250 MB y 15.000 archivos (el sitio usa unos 18 MB y 1.300) |
| Otros | 100 despliegues al día | 2 dominios propios |

Consultados en noviembre de 2026; revise los vigentes antes de depender de ellos.

## Mantenimiento

La [guía de mantenimiento](docs/mantenimiento.md) explica qué revisar tras cada
actualización, qué hacer cuando una fuente falla, las tareas manuales de cada año y cómo
agregar un indicador.

## Cómo usamos la IA

El proyecto se construyó con **Claude** (Anthropic), mediante la herramienta de programación
Claude Code, como asistente de un equipo que fijó el encargo, tomó las decisiones y aprobó cada
entrega. Los commits hechos con su ayuda llevan la marca `Co-Authored-By: Claude`.

**Cómo se trabajó**

1. **Un encargo con reglas.** El equipo escribió límites explícitos: solo datos abiertos
   oficiales y agregados, suprimir las celdas con menos de 5 casos, ningún secreto en el
   repositorio, un aviso visible de que la Resolución 256 es autorreportada, «nunca inventes ni
   estimes cifras» y conservar el último dato válido si una fuente falla. Esas reglas están en
   [`CLAUDE.md`](CLAUDE.md), que la IA lee al empezar cada sesión.
2. **Por fases y con aprobación.** Inventario de datos, ETL, diccionario, sitio, despliegue y
   documentación. Al terminar cada una, la IA resumió lo hecho y esperó el visto bueno antes de
   seguir.
3. **Diseño con referencias.** El equipo aportó las imágenes de referencia y pidió los cambios.
   La IA dibujó ilustraciones propias en SVG en vez de copiar imágenes de terceros, de las que
   no se conocen los derechos.

**Qué hizo la IA:** el inventario de fuentes (probando cada API), los extractores del ETL y
sus validaciones, las pruebas, el sitio y sus gráficas, la revisión de accesibilidad con axe,
los flujos de GitHub y esta documentación.

**Qué decidió el equipo:** aprobó las fuentes y los indicadores, eligió la licencia MIT,
decidió excluir de las proporciones los reportes imposibles (numerador mayor que denominador),
dirigió el diseño y resolvió cuándo y cómo publicar.

**Cómo se verificó lo que hizo la IA**

- Las cifras no se escriben a mano: cada una sale de una fila de una fuente, y la web solo
  elige, ordena y da formato.
- Pruebas automáticas, entre ellas las que comprueban que esta documentación coincide con el
  código y los datos.
- Antes de publicar se contrastó cada nombre del historial con el directorio de instituciones
  del REPS y se buscaron claves y correos.
- Revisión con axe en modo claro y oscuro y a distintos anchos de pantalla.

**Errores de la IA que se corrigieron**

- El primer ETL publicó nombres de profesionales independientes, que SISPRO incluye en sus
  reportes y son personas naturales. Se limitó el detalle a instituciones con NIT confirmadas
  en el REPS y se reescribió el historial local antes de subirlo.
- La primera regla de «reportes imposibles» descartaba reportes válidos que SISPRO reparte en
  varias filas (se vio en el reingreso de junio de 2024). La validación lo detectó y la regla
  pasó a evaluarse sobre la suma del prestador.
- Años escritos a mano en la web se reemplazaron por valores tomados de los datos, para que
  no queden desactualizados.

**Límites.** La IA puede equivocarse y el equipo responde por el contenido. Lo que no se
verificó está en los [pendientes](#pendientes-y-límites-conocidos).

## Pendientes y límites conocidos

- Falta la autorización escrita del DANE.
- En GitHub solo se han comprobado las pruebas; la actualización de datos y el despliegue en
  Vercel o Azure no se han probado.
- Los servicios habilitados y las camas recientes solo están en el portal del REPS, con
  inicio de sesión. El ETL detecta las exportaciones manuales, pero aún no las lee.
- No se contrastaron las cifras con el libro de indicadores de la Secretaría de Salud, cuya
  licencia prohíbe reproducirlo.
- La accesibilidad se revisó con axe, no con lectores de pantalla, y la vista en celular se
  revisó con ventanas de ese tamaño, no en teléfonos físicos.
- El acceso a SISPRO usa un servicio de Power BI sin documentar, que puede cambiar sin aviso.

## Créditos

Proyecto del **Reto Datos Abiertos con IA**, Cátedra TI, Universidad Nacional de Colombia,
Sede Medellín, 2026.

| Autor | Correo |
|---|---|
| Andres Felipe Arismendi Alzate | aarismendi@unal.edu.co |
| Jeferson Orley Restrepo Bedoya | Jorestrepob@unal.edu.co |
| Jose Luis Rueda Mayorga | Joruedam@unal.edu.co |
| Juan Pablo Pineda Lopera | jppinedal@unal.edu.co |

Se construyó con la ayuda de Claude (Anthropic); ver [Cómo usamos la IA](#cómo-usamos-la-ia).
Los datos son de las entidades citadas en [Fuentes y licencias](#fuentes-y-licencias).

## Licencia

El código y la documentación propia se publican con la [licencia MIT](LICENSE): se pueden
usar, cambiar y redistribuir conservando el aviso de autoría.

Las ilustraciones son propias. Las tipografías Lexend, Playfair Display y Grenze Gotisch tienen
la licencia SIL Open Font License 1.1.

La licencia MIT **no cubre los datos** de `data/` y `public/data/` ni los textos tomados de
las fuentes, como las definiciones de las fichas técnicas. Cada uno conserva las condiciones
de su fuente (ver «Fuentes y licencias»).

## Documentación

| Documento | Para qué |
|---|---|
| [Inventario de datos](docs/data-inventory.md) | Qué fuentes se revisaron y qué dio cada una |
| [Diccionario de datos](docs/diccionario-datos.md) | Columnas, códigos, cobertura y ficha de cada indicador |
| [ETL](etl/README.md) | Cómo corre y qué publica |
| [Mantenimiento](docs/mantenimiento.md) | Operación y cambios |
| [Convenciones](CLAUDE.md) | Reglas de datos y de código |
