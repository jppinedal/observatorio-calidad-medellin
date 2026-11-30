import type { Metadata } from "next";

import { Barras } from "@/componentes/graficas/Barras";
import { SERIE } from "@/componentes/graficas/Series";
import { Flota } from "@/componentes/infografia/Flota";
import { PortadaSirena } from "@/componentes/infografia/PortadaSirena";
import { Prehospitalaria } from "@/componentes/infografia/Prehospitalaria";
import { Relojes } from "@/componentes/infografia/Relojes";
import { BloqueIndicador } from "@/componentes/ui/BloqueIndicador";
import {
  Advertencia,
  Cifra,
  Corte,
  NoDisponible,
  Seccion,
  Tarjeta,
  textoCifra,
} from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Indice } from "@/componentes/ui/Indice";
import { Tabla } from "@/componentes/ui/Tabla";
import { TablaCruzada } from "@/componentes/ui/TablaCruzada";
import { fecha, numero } from "@/lib/formato";
import { esTotal, extremos, filasDe, TERRITORIOS, ultima } from "@/lib/series";
import { ficha, filasDeDimension, noDisponible } from "@/lib/servidor";

export const metadata: Metadata = { title: "Urgencias y traslados" };

const SECCIONES = [
  { id: "urgencias", titulo: "Atención en urgencias" },
  { id: "traslados", titulo: "Traslado especial de pacientes" },
  { id: "prehospitalaria", titulo: "Atención prehospitalaria" },
  { id: "ausentes", titulo: "Lo que no está disponible" },
];

const OFERTA = [
  { id: "reps_prestadores_transporte", nombre: "Prestadores de transporte especial" },
  { id: "reps_sedes_transporte", nombre: "Sedes de transporte especial" },
  { id: "ambulancias", nombre: "Ambulancias declaradas" },
];
const TONOS_OFERTA = ["tono-papel", "tono-papel", "tono-grafito"];
const TRIAGE = "res256_p310_triage2";
const APH = ["aph_registros", "aph_meses_con_datos", "aph_registros_naturaleza", "aph_registros_finalizacion"];

export default function Urgencias() {
  const filas = filasDeDimension("seguridad_efectividad", "urgencias_traslados", "oferta");
  const registros = filasDe(filas, "aph_registros", "05001");
  const meses = new Map(filasDe(filas, "aph_meses_con_datos", "05001").map((f) => [f.periodo, f.valor]));
  const [desde, hasta] = extremos(registros) ?? ["", ""];
  const anioAmbulancias = ultima(filas, "ambulancias", "05001")?.fecha_corte.slice(0, 4);
  const triage = ultima(filas, TRIAGE, "05001");

  return (
    <>
      <PortadaSirena
        titulo="Urgencias y traslados"
        destacado={
          triage && (
            <div className="mt-6 space-y-1">
              <p className="flex flex-wrap items-end gap-x-3">
                <span className="cifra text-7xl sm:text-8xl">{textoCifra({ ...triage, unidad: "" })}</span>
                <span className="max-w-48 pb-1 text-sm font-semibold">
                  minutos esperó en promedio un paciente en Triage II en Medellín
                </span>
              </p>
              <Corte fila={triage} />
            </div>
          )
        }
      >
        <p>Tiempos de espera en urgencias, transporte de pacientes y atención en el sitio del evento.</p>
      </PortadaSirena>
      <Indice secciones={SECCIONES} />

      <Seccion
        id="urgencias"
        titulo="Atención en urgencias"
        descripcion="Reportes de las instituciones según la Resolución 256 de 2016."
      >
        <Relojes filas={filasDe(filas, TRIAGE).filter(esTotal)} indicador={TRIAGE} />
        <BloqueIndicador ficha={ficha(TRIAGE)} filas={filas} tono="papel" />
        <BloqueIndicador ficha={ficha("res256_p213_reingreso_urgencias_72h")} filas={filas} />
      </Seccion>

      <Seccion id="traslados" titulo="Traslado especial de pacientes">
        <Flota filas={filasDe(filas, "capacidad_instalada", "05001")} />
        <ul className="grid gap-4 sm:grid-cols-3">
          {OFERTA.map(({ id, nombre }, i) => {
            const medellin = ultima(filas, id, "05001");
            return (
              <li key={id} className={`${TONOS_OFERTA[i]} aparece rounded-2xl p-5`}>
                <p className="cifra text-5xl">{textoCifra(medellin && { ...medellin, unidad: "" })}</p>
                <p className="mt-2 font-semibold">{nombre}</p>
                <p className="tenue text-xs">
                  Medellín{medellin ? ` · corte ${fecha(medellin.fecha_corte)}` : ""}
                </p>
              </li>
            );
          })}
        </ul>
        <BloqueIndicador ficha={ficha("res256_p314_satisfaccion_transporte")} filas={filas} tono="papel" cien />
        <Tarjeta>
          <Tabla
            titulo="Oferta habilitada en el REPS"
            columnas={[
              { titulo: "Concepto" },
              ...TERRITORIOS.map((t) => ({ titulo: t.nombre, numerica: true })),
              { titulo: "Corte" },
            ]}
            filas={OFERTA.map(({ id, nombre }) => {
              const medellin = ultima(filas, id, "05001");
              return {
                clave: id,
                celdas: [
                  nombre,
                  ...TERRITORIOS.map((t) => (
                    <Cifra key={t.clave} fila={ultima(filas, id, t.codigo)} conUnidad={false} />
                  )),
                  medellin ? fecha(medellin.fecha_corte) : "Sin dato",
                ],
              };
            })}
          />
          <p className="mt-3 text-sm text-suave">
            Las ambulancias son la última capacidad instalada publicada como dato abierto, la de{" "}
            {anioAmbulancias}. Son las declaradas en el registro, no las que están en servicio.
          </p>
        </Tarjeta>
        <FichaIndicador ficha={ficha("ambulancias")} />
      </Seccion>

      <Seccion
        id="prehospitalaria"
        titulo={`Atención prehospitalaria en Medellín, ${desde}–${hasta}`}
        descripcion="Registros de atención en el sitio del evento publicados en MEData."
      >
        <Advertencia titulo="No compare un año con otro">
          La serie tiene meses sin datos y un salto en 2022 que puede deberse a cambios en el
          registro. Llega solo hasta {hasta}.
        </Advertencia>
        <Prehospitalaria filas={APH.flatMap((id) => filasDe(filas, id, "05001"))} />
        <Desplegable titulo="Ver las tablas de detalle">
          <div className="space-y-6">
            <Barras
              titulo="Registros por año"
              unidad="Registros de atención prehospitalaria"
              series={[SERIE.medellin]}
              grupos={[...registros].reverse().map((f) => ({
                clave: f.periodo,
                etiqueta: f.periodo,
                detalle: `${numero(meses.get(f.periodo) ?? 0)} meses con datos`,
                valores: [{ serie: SERIE.medellin, valor: f.valor, texto: textoCifra(f) }],
              }))}
            />
            <TablaCruzada
              titulo="Registros por naturaleza del evento"
              encabezado="Naturaleza"
              filas={filasDe(filas, "aph_registros_naturaleza")}
              porFila={(f) => f.categoria ?? ""}
              porColumna={(f) => f.periodo}
            />
            <TablaCruzada
              titulo="Registros por forma de finalización"
              encabezado="Finalización"
              filas={filasDe(filas, "aph_registros_finalizacion")}
              porFila={(f) => f.categoria ?? ""}
              porColumna={(f) => f.periodo}
            />
            <TablaCruzada
              titulo="Registros por comuna o corregimiento del evento"
              encabezado="Comuna o corregimiento"
              filas={[...filasDe(filas, "aph_registros_comuna")].sort((a, b) =>
                a.territorio_cod.localeCompare(b.territorio_cod),
              )}
              porFila={(f) => f.territorio}
              porColumna={(f) => f.periodo}
            />
          </div>
        </Desplegable>
        <FichaIndicador ficha={ficha("aph_registros")} />
      </Seccion>

      <Seccion id="ausentes" titulo="Lo que no está disponible">
        <NoDisponible dato={noDisponible("crue")} />
        <NoDisponible dato={noDisponible("aph_reciente")} />
      </Seccion>
    </>
  );
}
