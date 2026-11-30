# Observatorio ciudadano de calidad de la atención hospitalaria, Medellín

App web pública y gratuita con indicadores de calidad de la atención hospitalaria en
Medellín (DIVIPOLA `05001`), comparados con Antioquia (`05`) y Colombia (`00`). Usa solo
datos abiertos oficiales, los más recientes, y muestra siempre la fecha de corte.

## Forma de trabajo

Por fases. Al terminar cada una: resumir lo hecho y **esperar el OK** antes de seguir.

| Fase | Contenido | Estado |
|---|---|---|
| F0 | Inventario de datos (`docs/data-inventory.md`) | Aprobada |
| F1 | ETL y pruebas | Aprobada |
| F2 | Diccionario de datos (`docs/diccionario-datos.md`) | Aprobada |
| F3 | Frontend | Aprobada |
| F4 | CI/CD y despliegue | Aprobada (sin subir ni probar en GitHub) |
| F5 | README y documentación (`README.md`, `docs/mantenimiento.md`) | Aprobada |

Las cinco fases del encargo están aprobadas. Publicar es una tarea del usuario (ver
`README.md`); los cambios nuevos se siguen presentando antes de darlos por terminados.

## Reglas de datos

- Nunca inventar ni estimar cifras. Lo que no exista se muestra como «No disponible como
  dato abierto», con la fuente alternativa (lista `no_disponibles` del catálogo).
- Esquema largo común: `indicador_id, dimension, fuente, territorio_cod, territorio,
  ips_codigo_habilitacion, ips_nombre, eps, periodo, valor, numerador, denominador, unidad,
  fecha_corte, es_preliminar, url_fuente`. Extensiones: `eps_codigo, categoria,
  n_reportantes, n_excluidos, suprimido`.
- Cada indicador tiene ficha en `data/indicadores.json`: definición, fórmula, numerador,
  denominador, sentido, fuente y enlace. Solo la Res. 256 tiene ficha técnica oficial.
- Solo agregados, sin datos personales. Se ocultan los conteos de 1 a 4 (los ceros se
  muestran), con supresión complementaria.
- Con nombre propio solo aparecen instituciones que el REPS confirma como IPS o transporte
  especial con NIT (`common/reps.py`). Los profesionales independientes son personas:
  cuentan en los totales y nunca en el detalle.
- Aviso visible: los indicadores de la Res. 256 son autorreportados por las IPS y la app
  no es un ranking oficial.
- En las proporciones de la Res. 256 se excluye de totales y detalle el reporte de un
  prestador en un periodo cuyo numerador supere al denominador (marca `excluye_imposibles`),
  y se cuenta en `n_excluidos` (decisión del usuario, 2026-11-29).
- Si una fuente falla, se conserva el último dato válido y se registra el intento.
- Preliminar o definitivo: toda cifra lleva `es_preliminar`.
- No unir series a través de un `quiebre_serie`; no comparar residencia con ocurrencia.
- El libro de la Secretaría de Salud solo sirve para contrastar: prohíbe su reproducción.
- DANE: citar la fuente. Falta autorización escrita antes del lanzamiento.
- No iniciar sesión en el portal del REPS ni evadir CAPTCHA: esas descargas son manuales.

## Arquitectura (todo gratuito)

- **ETL** (`etl/`): Python 3.12, polars, requests, duckdb, pdfplumber y pandera. Un módulo
  `extract_*.py` por fuente; `transform.py` y `load.py`. Salida estática en `public/data/`
  (JSON, y Parquet con DuckDB-WASM si los datos pasan de unos 5 MB).
- **Frontend** (`src/`): Next.js 16 con App Router y `output: 'export'`, TypeScript,
  Tailwind 4, Recharts para las líneas, barras en HTML y Leaflet sin mapa base para las
  comunas. En español, adaptable, WCAG AA y con modo oscuro.
- Páginas: Inicio (KPIs con semáforo frente a la línea nacional y fecha de corte);
  Seguridad y efectividad; Mortalidad (series y mapa por comuna); Urgencias y traslados;
  Experiencia del usuario (satisfacción y PQRD por EPS); Buscador de IPS (indicadores y
  servicios REPS de cada IPS); Metodología y fuentes (descarga CSV de todos los datos).
- **CI** (`.github/workflows/`): `ci.yml` prueba cada cambio; `etl.yml`, mensual y manual,
  corre ETL y pruebas, compila la web con los datos nuevos, hace commit y llama a
  `azure.yml`. Sin cron ni funciones serverless del hosting.
- **Despliegue**: Vercel Hobby (`vercel.json`, publica cada cambio de `main`) y Azure Static
  Web Apps Free (`staticwebapp.config.json` y `azure.yml`, solo con el secreto del token),
  explicados en el README. Las cabeceras de ambos deben coincidir (hay una prueba) y el
  servidor local las envía. Node 22 en `.nvmrc` y `engines`.
- Sin secretos en el repositorio. `SOCRATA_APP_TOKEN` va en entorno o en GitHub Secrets.

## Comandos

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

```powershell
.venv\Scripts\python.exe -m etl.herramientas.generar_catalogo
```

Web (Node 22, 22.12 o posterior):

```powershell
npm ci
```

```powershell
npm run dev
```

```powershell
npm run build
```

```powershell
npm run servir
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

## Estructura

```
etl/            extractores, transform, load, run; common/ compartido
data/           indicadores.json, cache/ (último dato válido), pdf_csv/, manual/
public/data/    salida publicada (generada)
public/fichas/  una ficha por sede para el buscador (generada al compilar, sin versionar)
src/app/        una carpeta por página
src/componentes/  marco/, ui/, graficas/, mapa/ y uno por página con interacción
src/lib/        lectura, formato, series, semáforo y mapa; sin interfaz y con pruebas
scripts/        preparar-datos, corregir-export, servidor local y prueba del despliegue
tests/          pruebas de Python, sin acceso a la red
docs/           inventario, diccionario, mantenimiento y evidencia
```

## Convenciones de la web

- La web no calcula ni estima cifras: elige, ordena y da formato a lo publicado.
- Solo los componentes de servidor leen `public/data` (`lib/servidor.ts`). Al navegador va
  lo mínimo.
- Las comparaciones usan siempre el mismo periodo. El semáforo compara Medellín con
  Colombia con una tolerancia de ±5 % (criterio propio). No se aplica a indicadores
  neutros, como las tasas sin ajuste por edad, ni a instituciones.
- Toda cifra muestra periodo y fecha de corte. Lo ausente usa `NoDisponible` o, si son
  varias juntas, `ListaNoDisponible`.
- Toda gráfica tiene su tabla; las series se distinguen por color y forma. El color nunca
  es la única señal.
- No usar `Intl` para formatear: el texto compilado y el del navegador deben coincidir.
- Los textos de las fuentes se pintan como texto, nunca como HTML.
- Revisar con axe (`npm run servir -- --axe` publica `/__axe.js`) en claro, oscuro y a
  360 px de ancho.

## Convenciones de código

- Español en nombres, comentarios, mensajes y documentación.
- Un extractor define `FUENTE` y `extraer(ctx) -> pl.DataFrame` con el esquema común, y se
  registra en `run.EXTRACTORES`. Fuente e indicadores van en el catálogo.
- Las descargas crudas van a `data/tmp/` y se borran. Nunca guardar ni imprimir registros
  individuales. Pedir solo las columnas necesarias, sin contactos ni documentos.
- Validar lo leído (sumas, rangos, columnas) y fallar con un mensaje claro: el orquestador
  conserva el dato anterior.
- No editar a mano `data/indicadores.json`, `data/cache/`, `public/data/` ni
  `docs/diccionario-datos.md`.
- Toda columna, código o archivo nuevo se describe en `etl/diccionario.py`.
- Las pruebas no usan la red. Las que miran los datos publicados llevan la marca `datos`.
- Al cambiar fuentes, páginas, comandos o lo no disponible, actualizar `README.md` y
  `docs/mantenimiento.md`: `tests/test_documentacion.py` lo comprueba.
- No escribir años fijos en la web ni en los lectores: tomarlos de los datos.

## Guía visual

Pedida por el usuario: juvenil, moderna, interactiva y muy visual, pero sobria e
impactante porque habla de enfermedad y muerte. Referencias: pareja editorial serif y sans,
portada negra con bloque carmín y secciones numeradas, e infografía de cifras grandes.

- Titulares en Playfair Display (`.titular`); texto y **todas las cifras** en Lexend.
- Bloques `tono-papel`, `-tinta`, `-carmin`, `-ambar` y `-grafito`. Pocos de color.
- El semáforo no usa rojo (el carmín es la identidad de Medellín): «peor» es un bloque
  oscuro con triángulo y texto.
- Series: Medellín carmín, Antioquia ámbar, Colombia azul. Rampa carmín en el mapa. Al
  cambiarlas, validar con el guion de la habilidad `dataviz` en ambos temas.
- Piezas en `componentes/visual/`: `Mosaico`, `BarrasComparadas`, `Cien` y `Chispa`. Las
  minigráficas parten de cero y no cruzan huecos ni quiebres de serie.
- Inicio: portada animada (`componentes/inicio/`), la visual principal; el usuario pide que
  llame la atención y se vea profesional. Arriba, titular y cuatro escenas propias (cuerpo en
  el escáner, corazón, monitor y manómetro) sobre fondo oscuro, con una sola transición. Abajo,
  cuatro cifras publicadas (`lib/portada.ts`) que son también el índice: la activa lleva la
  barra que marca el relevo y señalarla muestra su escena. Tiene botón de pausa, se detiene
  fuera de pantalla y no se mueve si se pide «reducir movimiento». Los dibujos no llevan
  cifras ni personas reconocibles. Lo que se mueva solo más de cinco segundos debe poder
  pausarse.
- En los indicadores del inicio hay pocos bloques de color.
- Las páginas de tema son infografías (`componentes/infografia/`), pedidas por el usuario con
  referencias propias. Comparten `PortadaEscena`:
  - Seguridad: sala de espera, pared crema y cinta amarilla; una banca de sillas por
    territorio. En las esperas una silla es un día o un minuto.
  - Mortalidad: violeta de duelo y gris de piedra, lápidas, figura con guadaña, hoja de
    calendario, muñecos y mapa con números. La letra gótica (Grenze Gotisch, `.gotico`) solo
    va en el título y en la lápida.
  - Urgencias: luz roja de ambulancia (`.tono-sirena`), trazo de pulso, relojes de una hora y
    una figura por cada ambulancia.
  - Experiencia: consulta blanca y cinco caritas, que son los elementos de las visuales. De
    verde a rojo solo para las respuestas de la encuesta; en los reclamos la carita toma el
    color del territorio. Las casillas grises no significan insatisfacción.
  - Buscador: marcador rojo con botiquín sobre el mapa de comunas. El REPS no trae
    coordenadas: no ubicar sedes ni insinuarlo; solo un enlace externo con la dirección.
- Figuras repetidas con `Hilera`: la pantalla dice cuánto vale cada una y la cifra exacta va
  al lado.
- Las ilustraciones son propias; no se publican imágenes de terceros sin permiso. Las fotos de
  `public/img/` son opcionales (ver `docs/mantenimiento.md`). Nunca dibujar una cruz roja sobre
  blanco: es un emblema protegido.
- Sin emojis ni cifras animadas que cuenten hacia arriba. Las animaciones respetan «reducir
  movimiento» y no destellan.

## Licencia

Código con licencia MIT (`LICENSE`), elegida por el usuario. No cubre los datos ni los textos
de las fuentes, que conservan sus condiciones.

## Commits

Pequeños, un tema por commit, en español y con prefijo: `feat`, `fix`, `docs`, `test`,
`ci`, `chore` o `datos`. Correr las pruebas antes. No subir (`push`) sin que lo pidan.

## Trampas conocidas

- SISPRO solo se lee por informes Power BI sin API documentada; los enlaces se toman de la
  página en cada corrida. `Periodo` es texto con varios formatos.
- La BDUA no tiene columna de periodo: se guarda una foto por mes.
- DANE: los bloques se reconocen por el nombre, no por el código. El libro de 2023 está
  protegido con contraseña.
- Los lectores de PDF son de la edición 2025.
- SISPRO puede traer varias filas de un prestador en un periodo (en reingreso 2024-06, el
  numerador y el denominador en filas distintas). La exclusión de reportes imposibles se
  evalúa sobre la suma del prestador, nunca fila por fila.
- Next 16 en Windows exporta mal los archivos de precarga: `scripts/corregir-export.mjs`
  los renombra después de compilar.
- Vercel Hobby solo despliega commits del dueño: el commit mensual lo firma el bot salvo
  que se defina la variable `AUTOR_DE_DATOS`. Sin probar contra Vercel.
- Los push hechos con `GITHUB_TOKEN` no disparan flujos: por eso `etl.yml` llama a
  `azure.yml` con el commit nuevo.
- En una pestaña oculta las transiciones no avanzan y axe da falsos fallos de contraste:
  desactívelas antes de auditar.
- Next 16 no tiene `next lint`. Su documentación está en `node_modules/next/dist/docs/`.
