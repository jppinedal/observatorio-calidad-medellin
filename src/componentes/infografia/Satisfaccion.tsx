"use client";

import { useState } from "react";

import { Corte, Excluidos, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { periodo as textoPeriodo } from "@/lib/formato";
import { TERRITORIOS } from "@/lib/series";
import type { Fila } from "@/lib/tipos";

import { Carita, SinCarita } from "./Carita";
import { Hilera } from "./Hilera";

const PERIODOS = 6;

export interface Medida {
  id: string;
  /** Texto del botón. */
  nombre: string;
  /** Qué significa una carita. */
  carita: string;
}

/** De cada 100 usuarios, cuántos respondieron a favor: una carita por cada uno. */
export function Satisfaccion({ medidas, filas }: { medidas: Medida[]; filas: Fila[] }) {
  const [pedida, setPedida] = useState(medidas[0].id);
  const medida = medidas.find((m) => m.id === pedida) ?? medidas[0];
  const propias = filas.filter((f) => f.indicador_id === medida.id);
  const periodos = [...new Set(propias.filter((f) => f.territorio_cod === "05001").map((f) => f.periodo))]
    .sort()
    .reverse()
    .slice(0, PERIODOS);
  const [elegido, setPeriodo] = useState("");
  const periodo = periodos.includes(elegido) ? elegido : periodos[0];
  const celdas = Object.fromEntries(
    TERRITORIOS.map((t) => [
      t.clave,
      propias.find((f) => f.territorio_cod === t.codigo && f.periodo === periodo),
    ]),
  );
  const medellin = celdas.medellin;

  return (
    <div className="tono-consulta space-y-5 rounded-2xl p-4 sm:p-8">
      <div>
        <h3 className="titular text-2xl sm:text-3xl">De cada 100 usuarios</h3>
        <p className="tenue mt-1 text-sm">
          Cada carita es una de cada cien personas encuestadas que {medida.carita}. Las casillas grises no
          entran en esa cifra; no significan por sí solas una mala experiencia.
        </p>
      </div>
      <div className="flex flex-wrap gap-6">
        <Selector
          etiqueta="Pregunta"
          valor={medida.id}
          alCambiar={setPedida}
          opciones={medidas.map((m) => ({ valor: m.id, texto: m.nombre }))}
        />
        <Selector
          etiqueta="Periodo de las caritas"
          valor={periodo}
          alCambiar={setPeriodo}
          opciones={periodos.map((p) => ({ valor: p, texto: textoPeriodo(p) }))}
        />
      </div>
      <ul aria-live="polite" className="grid gap-4 md:grid-cols-3">
        {TERRITORIOS.map((t) => {
          const fila = celdas[t.clave];
          return (
            <li key={t.clave} className="space-y-3 rounded-xl bg-superficie p-4">
              <p className="flex items-center gap-3">
                <Carita animo="muy-bueno" className="size-12 shrink-0" />
                <span>
                  <span className="cifra block text-4xl sm:text-5xl">{textoCifra(fila)}</span>
                  <span className="text-sm font-semibold">{t.nombre}</span>
                </span>
              </p>
              {fila?.valor != null && (
                <Hilera
                  valor={fila.valor}
                  puestos={100}
                  descripcion={`${t.nombre}: ${textoCifra(fila)} de las personas encuestadas`}
                  llena={<Carita animo="muy-bueno" className="size-full" />}
                  vacia={<SinCarita />}
                  className="mx-auto grid max-w-80 grid-cols-10 gap-1"
                  casilla="aspect-square w-full"
                />
              )}
            </li>
          );
        })}
      </ul>
      {medellin && <Corte fila={medellin} />}
      <Excluidos celdas={celdas} />
    </div>
  );
}
