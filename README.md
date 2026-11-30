# Observatorio ciudadano de calidad de la atención hospitalaria, Medellín

Sitio estático y gratuito con indicadores de calidad de la atención hospitalaria en Medellín,
comparados con Antioquia y Colombia, hecho solo con datos abiertos oficiales. Muestra siempre
la fecha de corte. No inventa ni estima cifras: lo que no existe se dice, con la fuente
alternativa.

> Los indicadores de la Resolución 256 de 2016 son autorreportados por las IPS. Esto no es un
> ranking oficial. El sitio es ciudadano e independiente: no representa a ninguna entidad.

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

## Correr en local

### Sitio

Requiere Node 22 (22.12 o posterior). Los datos ya vienen en `public/data/`.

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

## Pendientes y límites conocidos

- Falta la autorización escrita del DANE.
- En GitHub solo se han comprobado las pruebas; la actualización de datos y el despliegue en
  Vercel o Azure no se han probado.
- Los servicios habilitados y las camas recientes solo están en el portal del REPS, con
  inicio de sesión. El ETL detecta las exportaciones manuales, pero aún no las lee.
- No se contrastaron las cifras con el libro de indicadores de la Secretaría de Salud, cuya
  licencia prohíbe reproducirlo.
- La accesibilidad se revisó con axe, no con lectores de pantalla.
- El acceso a SISPRO usa un servicio de Power BI sin documentar, que puede cambiar sin aviso.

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
