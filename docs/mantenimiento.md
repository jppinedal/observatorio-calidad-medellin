# Guía de mantenimiento

Para quien opera el observatorio. Los comandos son de Windows, desde la raíz del proyecto.

## Después de cada actualización mensual

1. En GitHub, **Actions → Actualización de datos**, abra la última ejecución y lea el
   resumen: las fuentes que fallaron salen como advertencias.
2. En el sitio, **Metodología y fuentes → Fuentes** muestra el último intento de cada una. El
   detalle del error está en [`data/estado_fuentes.json`](../data/estado_fuentes.json).
3. Mire el inicio: un cambio brusco de una cifra o de un semáforo merece revisar la serie y
   cuántos reportes se excluyeron.
4. Revise las advertencias escritas a mano, que pueden dejar de ser ciertas: los cortes
   atípicos (`ATIPICOS`) y el cambio de serie (`QUIEBRE`) en
   [`generar_catalogo.py`](../etl/herramientas/generar_catalogo.py).
5. Si usa Vercel, confirme que hubo un despliegue nuevo (ver «Publicar» en el
   [README](../README.md)).

Si fallan las pruebas o la compilación, no se guarda nada y el sitio sigue con los datos
anteriores. Si solo falla la publicación en Azure, los datos ya quedaron guardados: vuelva a
ejecutar «Despliegue en Azure».

## Cuando una fuente falla

El resto se actualiza y la fuente conserva su último dato válido. Para reproducirlo:

```powershell
.venv\Scripts\python.exe -m etl.run --solo sispro_res256 --estricto
```

Cambie el nombre por el de la fuente. Corrija el lector, agregue una prueba con un ejemplo
inventado, corra las pruebas y confirme el código y los datos.

Si el error es «parece una descarga incompleta», llegaron menos de la mitad de las filas
anteriores. Compruebe la fuente antes de cambiar `FRACCION_MINIMA_FILAS` en
[`config.py`](../etl/config.py).

| Fuente | De qué depende | Qué revisar si falla |
|---|---|---|
| `sispro_res256` | Enlaces a Power BI en la página de SISPRO; servicio sin documentar | Que la página siga enlazando los informes; nombres de columnas y de periodos; que se admita comparar dos columnas |
| `supersalud_reclamos` | Informe mensual «PQRD y solicitudes de información (mes) (año)» y bases semestrales del portal de mapas | Cambios de nombre de archivo, de hoja, de columnas o del título «Reclamos en Salud (semestre)» |
| `adres_bdua` | Dos conjuntos de datos.gov.co | Que los totales sigan en los rangos del lector |
| `reps_datos_abiertos` | Conjuntos del REPS en datos.gov.co | Número mínimo de sedes e instituciones; fechas de corte |
| `dane_eevv` | Páginas anuales de defunciones y sus libros de Excel | Nombre de los archivos y de los cuadros; libros protegidos |
| `dane_poblacion` | Libro de proyecciones municipales | Nombre del archivo y de la hoja |
| `gobant_materna` | Un conjunto de datos.gov.co | Columnas y tres años consecutivos |
| `gis_comunas` | Capas del servidor de mapas de la Alcaldía | Direcciones de las capas y las 21 comunas |
| `medata_aph` | Un archivo CSV de MEData en una dirección fija | Que la dirección y las columnas sigan iguales |
| `minsalud_pdf` | Tres informes en PDF de una edición | Ver «Cada año» |

Algunas series solo guardan lo más reciente, por diseño: la tasa oficial de reclamos (el
último mes), las bases de reclamos (dos semestres), el detalle por institución de SISPRO
(ocho cortes) y el REPS (la foto vigente). El historial de git conserva lo anterior.

## Cada año

- **Informes del Ministerio.** Las direcciones son de la edición 2025. Con una nueva:
  actualice las direcciones y `EDICION` en [`extract_minsalud.py`](../etl/extract_minsalud.py),
  revise que las tablas sigan teniendo el mismo título y número, y actualice los nombres de
  los CSV en `TABLAS_PDF` de [`diccionario.py`](../etl/diccionario.py). Borre los CSV de la
  edición anterior de `data/pdf_csv/`. En el catálogo, revise los enlaces de «No disponible».
- **DANE.** Se leen el año en curso y los dos anteriores; los más antiguos se conservan como
  quedaron.
- **Series detenidas.** Atención prehospitalaria y mortalidad por comuna llegan a 2022, y la
  capacidad instalada es de 2022. Si vuelven a publicarse, revise los textos de las páginas
  de urgencias y mortalidad y la lista de «No disponible».
- **Node.** La versión 22 deja de tener soporte en abril de 2027: actualice `.nvmrc`,
  `engines` en `package.json` y la documentación.

## Tareas manuales

- **Exportaciones del REPS.** Siga [`data/manual/reps/README.md`](../data/manual/reps/README.md).
  El ETL avisa de los archivos, pero aún no los lee: con la primera muestra hay que escribir
  el lector, sin publicar contactos ni documentos.
- **Licencia del DANE.** Pida la autorización escrita antes de publicar y anote la respuesta
  en `FUENTES` de [`generar_catalogo.py`](../etl/herramientas/generar_catalogo.py) y en el
  README.

## Cambiar el proyecto

### Agregar un indicador

1. Escriba su ficha en [`generar_catalogo.py`](../etl/herramientas/generar_catalogo.py):
   unidad, sentido (`neutro` si no permite decir que un valor es mejor) y tipo de supresión.
   Genere el catálogo:

```powershell
.venv\Scripts\python.exe -m etl.herramientas.generar_catalogo
```

2. Haga que un extractor produzca sus filas. Si es una fuente nueva, defina `FUENTE` y
   `extraer(ctx)`, regístrela en `EXTRACTORES` de [`run.py`](../etl/run.py), descríbala en
   `FUENTES` y agréguela a las tablas del README y de esta guía.
3. **Privacidad.** Compruebe si la fuente trae personas. Con nombre solo pueden aparecer
   instituciones confirmadas en el REPS.
4. Describa toda columna o código nuevo en [`diccionario.py`](../etl/diccionario.py).
5. Muéstrelo en la web: [`secciones.ts`](../src/lib/secciones.ts) o la página que corresponda.
6. Corra todas las pruebas y revise la página en claro, oscuro y a 360 px.

### Poner una foto en una portada

Las portadas muestran ilustraciones propias. Para usar una fotografía, confirme antes que
tiene permiso para publicarla y guárdela en `public/img/` con el nombre de la página:
`seguridad`, `urgencias`, `experiencia` o `buscador`, en `.webp`, `.jpg` o `.png`. Si exige
crédito, escríbalo en un `.txt` con el mismo nombre. Compile de nuevo; la foto es decorativa,
así que no debe contener información que no esté también en el texto, y no debe mostrar
personas identificables sin su autorización.

### Publicar los datos sin volver a descargarlos

```powershell
.venv\Scripts\python.exe -m etl.run --sin-extraer
```

### Deshacer una actualización con datos malos

Revierta el commit «datos: actualización automática del ETL» y suba el cambio; el sitio se
publica de nuevo. La siguiente actualización traerá otra vez el problema si la fuente no lo
ha corregido: arréglelo o amplíe la validación del lector antes.

```powershell
git revert <commit>
```

```powershell
git push
```

### Dependencias

Las versiones de Python están fijas en [`requirements.txt`](../etl/requirements.txt) y las de
la web en `package-lock.json`. Al actualizarlas, corra todas las pruebas y compile.

```powershell
npm audit
```
