"use client";

import { useState } from "react";

import { Persona } from "@/componentes/infografia/Iconos";
import { Corte, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { deCada100, numero } from "@/lib/formato";
import { TERRITORIOS } from "@/lib/series";
import type { Fila } from "@/lib/tipos";

/** De cada 100 muertes, cuántas ocurrieron en una institución de salud. */
export function Instituciones({ filas }: { filas: Fila[] }) {
  const anios = [...new Set(filas.map((f) => f.periodo))].sort().reverse();
  const [anio, setAnio] = useState(anios[0]);
  const celdas = TERRITORIOS.flatMap((t) => {
    const fila = filas.find((f) => f.territorio_cod === t.codigo && f.periodo === anio);
    return fila ? [{ nombre: t.nombre, fila }] : [];
  });

  return (
    <div className="tono-duelo space-y-5 rounded-2xl p-5 sm:p-8">
      <div>
        <h3 className="titular text-2xl sm:text-3xl">¿Cuántas muertes ocurren en una institución de salud?</h3>
        <p className="tenue mt-1 text-sm">
          Cada figura es una de cada cien muertes. Las claras ocurrieron en un hospital, una clínica o un
          centro de salud.
        </p>
      </div>
      <div className="rounded-xl bg-black/25 p-3 [&_.antetitulo]:text-[color:var(--tenue)]">
        <Selector
          etiqueta="Año de las defunciones"
          valor={anio}
          alCambiar={setAnio}
          opciones={anios.map((a) => ({ valor: a, texto: a }))}
        />
      </div>
      <ul aria-live="polite" className="grid gap-8 sm:grid-cols-2">
        {celdas.map(({ nombre, fila }) => {
          const llenas = fila.valor === null ? 0 : deCada100(fila.valor);
          return (
            <li key={nombre} className="space-y-3">
              <p>
                <span className="cifra block text-5xl sm:text-6xl">{textoCifra(fila)}</span>
                <span className="mt-1 block text-lg font-semibold">{nombre}</span>
                {fila.numerador !== null && fila.denominador !== null && !fila.suprimido && (
                  <span className="tenue block text-sm">
                    {numero(fila.numerador)} de {numero(fila.denominador)} muertes
                  </span>
                )}
              </p>
              <div
                role="img"
                aria-label={`${nombre}: alrededor de ${llenas} de cada 100 muertes`}
                className="grid max-w-72 grid-cols-10 gap-1"
              >
                {Array.from({ length: 100 }, (_, i) => (
                  <Persona
                    key={i}
                    className={`w-full transition-opacity duration-500 ${i < llenas ? "text-white" : "opacity-25"}`}
                  />
                ))}
              </div>
              <Corte fila={fila} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
