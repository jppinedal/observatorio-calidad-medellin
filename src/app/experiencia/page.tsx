import type { Metadata } from "next";

import { Reclamos } from "@/componentes/experiencia/Reclamos";
import { Barras } from "@/componentes/graficas/Barras";
import { SERIE } from "@/componentes/graficas/Series";
import { BloqueIndicador } from "@/componentes/ui/BloqueIndicador";
import {
  Advertencia,
  NoDisponible,
  Seccion,
  textoCifra,
  TituloPagina,
} from "@/componentes/ui/Bloques";
import { Comparacion } from "@/componentes/ui/Comparacion";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Indice } from "@/componentes/ui/Indice";
import { TablaCruzada } from "@/componentes/ui/TablaCruzada";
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

export default function Experiencia() {
  const filas = filasDeDimension("percepcion_experiencia");
  const de = (...ids: string[]) => filas.filter((f) => ids.includes(f.indicador_id));
  const nombreEps = (eps: string | null) => eps ?? "Total nacional";
  const recomendaria = de("encuesta_eps_recomendaria").sort((a, b) => (b.valor ?? 0) - (a.valor ?? 0));
  const experiencia = de("encuesta_eps_experiencia_global").sort((a, b) =>
    nombreEps(a.eps).localeCompare(nombreEps(b.eps), "es"),
  );

  return (
    <>
      <TituloPagina titulo="Experiencia del usuario">
        <p>
          Qué reportan las instituciones sobre la satisfacción, qué reclamos radican las personas
          ante la Superintendencia de Salud y qué responde la encuesta nacional sobre las EPS.
        </p>
      </TituloPagina>
      <Indice secciones={SECCIONES} />

      <Seccion
        id="satisfaccion"
        titulo="Satisfacción con la IPS"
        descripcion="Encuestas que cada institución aplica a sus propios usuarios y reporta según la Resolución 256."
      >
        <BloqueIndicador ficha={ficha("res256_p314_satisfaccion")} filas={filas} />
        <BloqueIndicador ficha={ficha("res256_p315_recomendaria")} filas={filas} />
      </Seccion>

      <Seccion
        id="reclamos"
        titulo="Reclamos ante la Superintendencia de Salud"
        descripcion="Peticiones, quejas y reclamos (PQRD) contra las EPS. La primera cifra es la oficial, acumulada del año; la segunda la calcula este observatorio por semestre. No son comparables entre sí."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <Comparacion ficha={ficha("reclamos_tasa_oficial")} filas={de("reclamos_tasa_oficial")} />
            <FichaIndicador ficha={ficha("reclamos_tasa_oficial")} />
          </div>
          <div className="space-y-3">
            <Comparacion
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
        <Barras
          titulo="Usuarios que sí recomendarían su EPS"
          unidad="Porcentaje de usuarios encuestados en todo el país"
          series={[SERIE.colombia]}
          grupos={recomendaria.map((f) => ({
            clave: nombreEps(f.eps),
            etiqueta: nombreEps(f.eps),
            valores: [{ serie: SERIE.colombia, valor: f.valor, texto: textoCifra(f) }],
          }))}
        />
        <details className="rounded-lg border border-borde bg-superficie p-3">
          <summary className="cursor-pointer font-semibold">Ver la experiencia global por EPS</summary>
          <div className="mt-3">
            <TablaCruzada
              titulo="Experiencia con la EPS en los últimos seis meses (% de usuarios)"
              encabezado="EPS"
              filas={experiencia}
              porFila={(f) => nombreEps(f.eps)}
              porColumna={(f) => f.categoria ?? ""}
              ordenColumnas={RESPUESTAS}
            />
          </div>
        </details>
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
