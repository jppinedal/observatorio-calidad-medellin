"use client";

import { useState } from "react";

import { Corte, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { periodo as textoPeriodo } from "@/lib/formato";
import { filasDe, TERRITORIOS } from "@/lib/series";
import type { Fila } from "@/lib/tipos";

const ESFERA = 60; // minutos de una vuelta
const RADIO = 52;
const VUELTA = 2 * Math.PI * RADIO;

/** Minutos de espera dibujados sobre un reloj de una hora, por territorio. */
export function Relojes({ filas, indicador }: { filas: Fila[]; indicador: string }) {
  const propias = filasDe(filas, indicador);
  const periodos = [...new Set(propias.filter((f) => f.territorio_cod === "05001").map((f) => f.periodo))]
    .reverse()
    .slice(0, 6);
  const [periodo, setPeriodo] = useState(periodos[0]);
  const de = (codigo: string) => propias.find((f) => f.territorio_cod === codigo && f.periodo === periodo);
  const medellin = de("05001");

  return (
    <div className="tono-sirena space-y-5 rounded-2xl p-5 sm:p-8">
      <div>
        <h3 className="titular text-2xl sm:text-3xl">Cuánto espera un paciente en Triage II</h3>
        <p className="tenue mt-1 text-sm">
          Promedio de minutos hasta ser atendido en urgencias. Cada reloj es una hora.
        </p>
      </div>
      <div className="rounded-xl bg-black/25 p-3 [&_.antetitulo]:text-[color:var(--tenue)]">
        <Selector
          etiqueta="Periodo de los relojes"
          valor={periodo}
          alCambiar={setPeriodo}
          opciones={periodos.map((p) => ({ valor: p, texto: textoPeriodo(p) }))}
        />
      </div>
      <ul className="grid gap-4 sm:grid-cols-3">
        {TERRITORIOS.map((t) => {
          const fila = de(t.codigo);
          const minutos = fila?.valor ?? null;
          const parte = Math.min((minutos ?? 0) / ESFERA, 1);
          const principal = t.clave === "medellin";
          return (
            <li key={t.clave} className="flex flex-col items-center gap-2">
              <svg
                viewBox="0 0 140 140"
                role="img"
                aria-label={`${t.nombre}: ${textoCifra(fila)} ${fila?.unidad ?? ""}`}
                className={principal ? "w-48" : "w-40"}
              >
                <circle cx="70" cy="70" r={RADIO} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="14" />
                <circle
                  cx="70"
                  cy="70"
                  r={RADIO}
                  fill="none"
                  stroke={principal ? "#ffffff" : "#ff8d93"}
                  strokeWidth="14"
                  strokeDasharray={`${parte * VUELTA} ${VUELTA}`}
                  transform="rotate(-90 70 70)"
                  className="transition-[stroke-dasharray] duration-700"
                />
                {Array.from({ length: 12 }, (_, i) => (
                  <line
                    key={i}
                    x1="70"
                    x2="70"
                    y1="3"
                    y2={i % 3 === 0 ? 11 : 8}
                    stroke="currentColor"
                    strokeOpacity="0.6"
                    strokeWidth="2"
                    transform={`rotate(${i * 30} 70 70)`}
                  />
                ))}
                <text x="70" y="74" textAnchor="middle" fill="currentColor" fontSize="28" fontWeight="600">
                  {textoCifra(fila)}
                </text>
                <text x="70" y="92" textAnchor="middle" fill="currentColor" fontSize="11" opacity="0.8">
                  minutos
                </text>
              </svg>
              <p className={principal ? "text-lg font-semibold" : "tenue"}>{t.nombre}</p>
              {minutos !== null && minutos > ESFERA && <p className="text-xs">Más de una hora</p>}
            </li>
          );
        })}
      </ul>
      {medellin && <Corte fila={medellin} />}
    </div>
  );
}
