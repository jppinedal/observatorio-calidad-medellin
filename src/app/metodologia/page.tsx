import type { Metadata } from "next";

import { NoDisponible, Seccion, Tarjeta, TituloPagina } from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Indice } from "@/componentes/ui/Indice";
import { Tabla } from "@/componentes/ui/Tabla";
import { CREDITOS } from "@/lib/creditos";
import { fecha, numero } from "@/lib/formato";
import { TOLERANCIA } from "@/lib/semaforo";
import { catalogo, diccionario, estadoFuentes, manifiesto } from "@/lib/servidor";

export const metadata: Metadata = { title: "Metodología y fuentes" };

const SECCIONES = [
  { id: "descargas", titulo: "Descargas" },
  { id: "lectura", titulo: "Cómo leer las cifras" },
  { id: "fuentes", titulo: "Fuentes" },
  { id: "indicadores", titulo: "Indicadores" },
  { id: "diccionario", titulo: "Diccionario de datos" },
  { id: "ausentes", titulo: "Lo que no está disponible" },
  { id: "creditos", titulo: "Créditos" },
];

const DESCARGAS = [
  {
    archivo: "descargas/observatorio-csv.zip",
    titulo: "Todos los datos en CSV (ZIP)",
    detalle: "Cifras, detalle por institución, directorio de sedes, capacidad, catálogo y diccionario.",
  },
  {
    archivo: "observatorio.parquet",
    titulo: "Cifras en Parquet",
    detalle: "La tabla larga de indicadores, para análisis.",
  },
  { archivo: "indicadores.json", titulo: "Catálogo de indicadores (JSON)", detalle: "Fichas, fuentes y ausencias." },
  { archivo: "diccionario.json", titulo: "Diccionario de datos (JSON)", detalle: "Tablas, columnas y códigos." },
  { archivo: "estado.json", titulo: "Estado de las fuentes (JSON)", detalle: "Último intento y último dato válido." },
  { archivo: "geo/comunas.geojson", titulo: "Comunas y corregimientos (GeoJSON)", detalle: "Polígonos del mapa." },
];

const DIMENSIONES: Record<string, string> = {
  seguridad_efectividad: "Seguridad y efectividad",
  mortalidad: "Mortalidad",
  urgencias_traslados: "Urgencias y traslados",
  percepcion_experiencia: "Experiencia del usuario",
  oferta: "Oferta de servicios",
  contexto: "Contexto",
};

function tamano(bytes: number): string {
  return bytes >= 1_000_000 ? `${numero(bytes / 1_000_000, 1)} MB` : `${numero(Math.ceil(bytes / 1000))} kB`;
}

export default function Metodologia() {
  const { indicadores, fuentes, no_disponibles, avisos } = catalogo();
  const estados = estadoFuentes();
  const { archivos } = manifiesto();
  const { tablas, reglas } = diccionario();
  const tolerancia = Math.round(TOLERANCIA * 100);

  return (
    <>
      <TituloPagina rotulo="Método" antetitulo="Transparencia" titulo="Metodología y fuentes">
        <p>De dónde sale cada cifra, cómo se agrega, qué se oculta y cómo descargar todo.</p>
      </TituloPagina>
      <Indice secciones={SECCIONES} />

      <Seccion id="descargas" titulo="Descargas">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DESCARGAS.map((d) => (
            <li key={d.archivo}>
              <div className="tono-papel clicable h-full rounded-2xl p-5">
                <p aria-hidden="true" className="antetitulo text-acento">
                  {d.archivo.split(".").at(-1)}
                </p>
                <a href={`/data/${d.archivo}`} download className="enlace-total mt-1 block font-semibold">
                  {d.titulo}
                </a>
                <p className="mt-1 text-sm text-suave">
                  {d.detalle}
                  {archivos[d.archivo] ? ` ${tamano(archivos[d.archivo])}.` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="max-w-3xl text-sm text-suave">
          Cada fuente tiene su propia licencia y forma de citar (ver «Fuentes»). Revísela antes de
          redistribuir los datos.
        </p>
      </Seccion>

      <Seccion id="lectura" titulo="Cómo leer las cifras">
        <Tarjeta>
          <dl className="max-w-3xl space-y-3">
            {[
              ["No es un ranking", `${avisos[0]} ${avisos[1]}`],
              [
                "Semáforo",
                `Compara a Medellín con Colombia en el mismo periodo. Una diferencia de hasta ${tolerancia} % se lee como «similar». Es un criterio de este sitio, no oficial. No se aplica a tasas sin ajuste por edad, a conteos ni a instituciones.`,
              ],
              [
                "Totales de un territorio",
                "En los indicadores de la Resolución 256 son la suma de los numeradores dividida por la suma de los denominadores de quienes reportaron. Si cambia quién reporta, cambia la cifra.",
              ],
              [
                "Reportes imposibles",
                "En las proporciones de la Resolución 256 se excluyen los reportes con numerador mayor que el denominador, como más caídas que personas atendidas. Cada cifra indica cuántos se excluyeron. La regla solo detecta ese error: pueden quedar otros.",
              ],
              [
                "Privacidad",
                "Se ocultan los conteos entre 1 y 4, y las celdas que permitirían deducirlos. Los ceros se muestran. Solo aparecen con nombre las instituciones; los profesionales independientes cuentan en los totales.",
              ],
              [
                "Cifras preliminares",
                "Se marcan como preliminares: pueden cambiar cuando la fuente publique el dato definitivo.",
              ],
              [
                "Cambios de serie",
                "Cuando una fuente cambia la forma de medir, la línea se corta: los valores de antes y después no se comparan.",
              ],
              [
                "Residencia y atención",
                "Algunas cifras se cuentan donde vive la persona y otras donde la atendieron o donde ocurrió el hecho. No son comparables entre sí.",
              ],
              [
                "Si una fuente falla",
                "Se conserva el último dato válido y se registra la fecha del último intento.",
              ],
            ].map(([termino, texto]) => (
              <div key={termino}>
                <dt className="font-semibold">{termino}</dt>
                <dd className="text-sm">{texto}</dd>
              </div>
            ))}
          </dl>
        </Tarjeta>
      </Seccion>

      <Seccion id="fuentes" titulo="Fuentes">
        <ul className="grid gap-3 md:grid-cols-2">
          {Object.entries(fuentes).map(([id, fuente]) => {
            const estado = estados[id];
            return (
              <li key={id}>
                <Tarjeta className="h-full space-y-1 text-sm">
                  <h3 className="text-base font-semibold">
                    <a href={fuente.url}>{fuente.nombre}</a>
                  </h3>
                  <p>Licencia: {fuente.licencia}</p>
                  {fuente.cita && <p>{fuente.cita}</p>}
                  {estado ? (
                    <p className="text-suave">
                      {estado.fecha_corte_max && `Dato hasta el ${fecha(estado.fecha_corte_max)}. `}
                      Último intento: {fecha(estado.ultimo_intento)}
                      {estado.estado === "ok"
                        ? ", correcto."
                        : `, con error. Se muestra el dato anterior${estado.ultimo_exito ? `, obtenido el ${fecha(estado.ultimo_exito)}` : ""}.`}
                    </p>
                  ) : (
                    <p className="text-suave">Sin registro de actualización.</p>
                  )}
                </Tarjeta>
              </li>
            );
          })}
        </ul>
      </Seccion>

      <Seccion id="indicadores" titulo="Indicadores">
        {Object.entries(DIMENSIONES).map(([dimension, titulo]) => (
          <div key={dimension} className="space-y-2">
            <h3 className="titular pt-3 text-2xl">{titulo}</h3>
            {indicadores
              .filter((i) => i.dimension === dimension)
              .map((i) => (
                <div key={i.id} className="space-y-1">
                  <p className="text-sm">
                    <span className="font-medium">{i.nombre}</span>{" "}
                    <code className="text-xs break-all text-suave">{i.id}</code>
                  </p>
                  <FichaIndicador ficha={i} />
                </div>
              ))}
          </div>
        ))}
      </Seccion>

      <Seccion id="diccionario" titulo="Diccionario de datos">
        <Tarjeta>
          <h3 className="font-semibold">Reglas para usar los archivos</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {reglas.map((regla) => (
              <li key={regla}>{regla.replaceAll("`", "")}</li>
            ))}
          </ul>
        </Tarjeta>
        {Object.entries(tablas).map(([id, tabla]) => (
          <Desplegable key={id} titulo={tabla.titulo}>
            <p className="text-sm text-suave">{tabla.descripcion.replaceAll("`", "")}</p>
            <div className="mt-2">
              <Tabla
                titulo={`Columnas de ${tabla.titulo}`}
                tituloVisible={false}
                columnas={[{ titulo: "Columna" }, { titulo: "Tipo" }, { titulo: "Descripción" }]}
                filas={tabla.columnas.map((c) => ({
                  clave: c.columna,
                  celdas: [
                    <code key="c">{c.columna}</code>,
                    c.tipo,
                    c.descripcion.replaceAll("`", ""),
                  ],
                }))}
              />
            </div>
          </Desplegable>
        ))}
      </Seccion>

      <Seccion id="ausentes" titulo="Lo que no está disponible">
        <ul className="grid gap-3 md:grid-cols-2">
          {no_disponibles.map((dato) => (
            <li key={dato.id}>
              <NoDisponible dato={dato} />
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion id="creditos" titulo="Créditos">
        <Tarjeta className="space-y-3 text-sm">
          <p>
            Proyecto del <strong>{CREDITOS.reto}</strong>, {CREDITOS.catedra}, {CREDITOS.universidad},{" "}
            {CREDITOS.anio}.
          </p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {CREDITOS.autores.map((autor) => (
              <li key={autor} className="font-semibold">
                {autor}
              </li>
            ))}
          </ul>
          <p className="text-suave">
            Se construyó con la ayuda de Claude (Anthropic); el README explica cómo se usó. Los datos
            son de las entidades citadas en «Fuentes».
          </p>
        </Tarjeta>
      </Seccion>
    </>
  );
}
