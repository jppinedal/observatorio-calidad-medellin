import type { Metadata } from "next";

import { Reclamos } from "@/componentes/experiencia/Reclamos";
import { Encuesta } from "@/componentes/infografia/Encuesta";
import { PortadaConsulta } from "@/componentes/infografia/PortadaConsulta";
import { Satisfaccion } from "@/componentes/infografia/Satisfaccion";
import { BloqueIndicador } from "@/componentes/ui/BloqueIndicador";
import { Advertencia, Corte, NoDisponible, Seccion, textoCifra } from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Indice } from "@/componentes/ui/Indice";
import { TablaCruzada } from "@/componentes/ui/TablaCruzada";
import { Mosaico } from "@/componentes/visual/Mosaico";
import { esTotal, ultima } from "@/lib/series";
import { ficha, filasDeDimension, manifiesto, noDisponible } from "@/lib/servidor";

export const metadata: Metadata = { title: "Experiencia del usuario" };

const SECCIONES = [
  { id: "satisfaccion", titulo: "Satisfacción con la IPS" },
  { id: "reclamos", titulo: "Reclamos (PQRD)" },
  { id: "encuesta", titulo: "Encuesta sobre las EPS" },
  { id: "ausentes", titulo: "Lo que no está disponible" },
];

const SEMESTRALES = [
  "reclamos_por_eps",
  "reclamos_por_eps_tasa",
  "reclamos_por_macromotivo_tasa",
  "reclamos_por_motivo_tasa",
  "reclamos_eps_macromotivo_tasa",
];

const RESPUESTAS = ["Muy bueno", "Bueno", "Ni bueno ni malo", "Malo", "Muy malo"];

const MEDIDAS = [
  {
    id: "res256_p314_satisfaccion",
    nombre: "Satisfacción con la IPS",
    carita: "calificaron bien su experiencia con la institución",
  },
  {
    id: "res256_p315_recomendaria",
    nombre: "Recomendaría la IPS",
    carita: "recomendarían la institución",
  },
];

export default function Experiencia() {
  const filas = filasDeDimension("percepcion_experiencia");
  const de = (...ids: string[]) => filas.filter((f) => ids.includes(f.indicador_id));
  const nombreEps = (eps: string | null) => eps ?? "Total nacional";
  const recomendaria = de("encuesta_eps_recomendaria");
  const satisfaccion = ultima(filas, MEDIDAS[0].id, "05001");
  const experiencia = de("encuesta_eps_experiencia_global").sort((a, b) =>
    nombreEps(a.eps).localeCompare(nombreEps(b.eps), "es"),
  );

  return (
    <>
      <PortadaConsulta
        titulo="Experiencia del usuario"
        destacado={
          satisfaccion && (
            <div className="mt-6 space-y-1">
              <p className="flex flex-wrap items-end gap-x-3">
                <span className="cifra text-6xl sm:text-7xl">{textoCifra(satisfaccion)}</span>
                <span className="max-w-56 pb-1 text-sm font-semibold">
                  de satisfacción global con la IPS en Medellín, según las encuestas que reportan las
                  propias instituciones
                </span>
              </p>
              <Corte fila={satisfaccion} />
            </div>
          )
        }
      >
        <p>
          Qué reportan las instituciones sobre la satisfacción, qué reclamos radican las personas
          ante la Superintendencia de Salud y qué responde la encuesta nacional sobre las EPS.
        </p>
      </PortadaConsulta>
      <Indice secciones={SECCIONES} />

      <Seccion
        id="satisfaccion"
        titulo="Satisfacción con la IPS"
        descripcion="Encuestas que cada institución aplica a sus propios usuarios y reporta según la Resolución 256."
      >
        <Satisfaccion medidas={MEDIDAS} filas={de(...MEDIDAS.map((m) => m.id)).filter(esTotal)} />
        <BloqueIndicador ficha={ficha("res256_p314_satisfaccion")} filas={filas} tono="tinta" />
        <BloqueIndicador ficha={ficha("res256_p315_recomendaria")} filas={filas} tono="papel" />
      </Seccion>

      <Seccion
        id="reclamos"
        titulo="Reclamos ante la Superintendencia de Salud"
        descripcion="Peticiones, quejas y reclamos (PQRD) contra las EPS. La primera cifra es la oficial, acumulada del año; la segunda la calcula este observatorio por semestre. No son comparables entre sí."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <Mosaico ficha={ficha("reclamos_tasa_oficial")} filas={de("reclamos_tasa_oficial")} tono="grafito" />
            <FichaIndicador ficha={ficha("reclamos_tasa_oficial")} />
          </div>
          <div className="space-y-3">
            <Mosaico
              ficha={ficha("reclamos_eps_total_tasa")}
              filas={de("reclamos_eps_total_tasa")}
              titulo="Reclamos contra EPS por semestre"
            />
            <FichaIndicador ficha={ficha("reclamos_eps_total_tasa")} />
          </div>
        </div>
        <Reclamos filas={de(...SEMESTRALES)} corteAfiliados={manifiesto().fecha_corte_afiliados_para_tasas} />
        <FichaIndicador ficha={ficha("reclamos_por_eps_tasa")} conNombre />
      </Seccion>

      <Seccion
        id="encuesta"
        titulo={`Encuesta nacional de satisfacción sobre las EPS, ${recomendaria[0]?.periodo ?? "sin datos"}`}
      >
        <Advertencia titulo="Es nacional y habla de las EPS">
          No tiene cifras de Medellín ni de Antioquia, y no califica hospitales ni clínicas.
        </Advertencia>
        <Encuesta experiencia={experiencia} recomendaria={recomendaria} />
        <Desplegable titulo="Ver la experiencia global por EPS">
          <TablaCruzada
            titulo="Experiencia con la EPS en los últimos seis meses (% de usuarios)"
            encabezado="EPS"
            filas={experiencia}
            porFila={(f) => nombreEps(f.eps)}
            porColumna={(f) => f.categoria ?? ""}
            ordenColumnas={RESPUESTAS}
          />
        </Desplegable>
        <FichaIndicador ficha={ficha("encuesta_eps_recomendaria")} conNombre />
        <FichaIndicador ficha={ficha("encuesta_eps_experiencia_global")} conNombre />
      </Seccion>

      <Seccion id="ausentes" titulo="Lo que no está disponible">
        <NoDisponible dato={noDisponible("encuesta_medellin")} />
        <NoDisponible dato={noDisponible("ranking_ips")} />
      </Seccion>
    </>
  );
}
