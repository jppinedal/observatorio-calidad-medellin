# Observatorio ciudadano de calidad de la atención hospitalaria, Medellín

Sitio estático y gratuito con indicadores de calidad de la atención hospitalaria en Medellín,
comparados con Antioquia y Colombia, hecho solo con datos abiertos oficiales. Muestra siempre
la fecha de corte.

> Los indicadores de la Resolución 256 de 2016 son autorreportados por las IPS. Esto no es un
> ranking oficial.

## Correr en local

Requiere Node 22 y, para el ETL, Python 3.12.

```powershell
npm ci
```

```powershell
npm run build
```

```powershell
npm run servir
```

El sitio queda en `http://localhost:4317`, con las mismas cabeceras de producción. Los datos
ya vienen en `public/data/`; para actualizarlos vea [`etl/README.md`](etl/README.md).

## Cómo se actualiza

| Flujo (`.github/workflows/`) | Cuándo | Qué hace |
|---|---|---|
| `ci.yml`, «Pruebas» | Cada push a `main` y cada pull request | Prueba la web y el ETL |
| `etl.yml`, «Actualización de datos» | Día 6 de cada mes y a mano | Corre el ETL y sus pruebas, compila la web con los datos nuevos, los guarda en `main` y publica |
| `azure.yml`, «Despliegue en Azure» | Cada push a `main`, tras la actualización y a mano | Publica en Azure, si está configurado |

Vercel publica por su cuenta cada cambio de `main`. Nada depende de funciones ni de tareas
programadas del hosting.

## Publicar

Se puede usar Vercel, Azure o los dos. Todo cabe en los planes gratuitos.

### Antes de publicar

1. **Licencia del DANE.** Falta la autorización escrita para redistribuir sus cifras. Hasta
   tenerla, mantenga el repositorio privado y no difunda el sitio.
2. **Correo en los commits.** En un repositorio público, el historial muestra el correo de
   cada autor. GitHub ofrece una dirección privada (Settings → Emails) para los commits.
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

- GitHub desactiva las tareas programadas de un repositorio público tras 60 días sin
  actividad. El commit mensual la mantiene; si se desactiva, reactívela en **Actions**.
- Node 22 deja de tener soporte en abril de 2027: actualice `.nvmrc` y `engines` en
  `package.json`.
- Al cambiar las cabeceras, edite `vercel.json` y `staticwebapp.config.json`: una prueba
  exige que coincidan.

## Documentación

- [Inventario de datos](docs/data-inventory.md)
- [Diccionario de datos](docs/diccionario-datos.md)
- [ETL](etl/README.md)
- [Convenciones del proyecto](CLAUDE.md)
