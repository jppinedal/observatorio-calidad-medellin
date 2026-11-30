"use client";

import { useState } from "react";

import { Cifra, textoCifra } from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import type { Fila } from "@/lib/tipos";

import { Carita, SinCarita, type Animo } from "./Carita";
import { Hilera } from "./Hilera";

/** Las cinco respuestas de la encuesta, de la mejor a la peor. */
const RESPUESTAS: { categoria: string; animo: Animo }[] = [
  { categoria: "Muy bueno", animo: "muy-bueno" },
  { categoria: "Bueno", animo: "bueno" },
  { categoria: "Ni bueno ni malo", animo: "neutro" },
  { categoria: "Malo", animo: "malo" },
  { categoria: "Muy malo", animo: "muy-malo" },
];

const TOTAL = "Total nacional";
const PUNTOS_POR_CARITA = 5;

const nombreDe = (f: Fila) => f.eps ?? TOTAL;

/** La encuesta nacional sobre las EPS: la experiencia en cinco caritas y quién la recomienda. */
export function Encuesta({ experiencia, recomendaria }: { experiencia: Fila[]; recomendaria: Fila[] }) {
  const nombres = [...new Set(experiencia.map(nombreDe))].sort((a, b) =>
    a === TOTAL ? -1 : b === TOTAL ? 1 : a.localeCompare(b, "es"),
  );
  const [eps, setEps] = useState(TOTAL);
  const [respuesta, setRespuesta] = useState(RESPUESTAS[0].categoria);
  const delaEps = experiencia.filter((f) => nombreDe(f) === eps);
  const de = (categoria: string) => delaEps.find((f) => f.categoria === categoria);
  const elegida = RESPUESTAS.find((r) => r.categoria === respuesta) ?? RESPUESTAS[0];
  const fila = de(elegida.categoria);
  const ordenadas = [...recomendaria].sort((a, b) => (b.valor ?? 0) - (a.valor ?? 0));

  return (
    <div className="space-y-5">
      <div className="tono-consulta space-y-5 rounded-2xl p-4 sm:p-8">
        <div>
          <h3 className="titular text-2xl sm:text-3xl">¿Cómo fue la experiencia con la EPS?</h3>
          <p className="tenue mt-1 text-sm">
            Respuestas sobre los últimos seis meses, en porcentaje de personas encuestadas. Toque una
            carita.
          </p>
        </div>
        <Selector
          etiqueta="EPS"
          valor={eps}
          alCambiar={setEps}
          opciones={nombres.map((n) => ({ valor: n, texto: n }))}
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {RESPUESTAS.map((r) => (
            <li key={r.categoria} className="flex">
              <button
                type="button"
                aria-pressed={r.categoria === elegida.categoria}
                onClick={() => setRespuesta(r.categoria)}
                className="puesto"
              >
                <Carita animo={r.animo} className="size-16 drop-shadow-md lg:size-24" />
                <span className="cifra text-3xl">{textoCifra(de(r.categoria))}</span>
                <span>{r.categoria}</span>
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite" className="grid gap-5 rounded-xl bg-superficie p-4 sm:grid-cols-[1fr_20rem] sm:items-center">
          <div>
            <p className="antetitulo text-suave">{eps}</p>
            <p className="mt-2">
              <span className="cifra block text-5xl sm:text-6xl">{textoCifra(fila)}</span>
              <span className="mt-2 block text-sm">
                de las personas encuestadas respondió «{elegida.categoria.toLowerCase()}».
              </span>
            </p>
            <p className="mt-2 text-xs text-suave">Cada casilla es una de cada cien personas.</p>
          </div>
          {fila?.valor != null ? (
            <Hilera
              valor={fila.valor}
              puestos={100}
              descripcion={`${eps}: ${textoCifra(fila)} respondió ${elegida.categoria}`}
              llena={<Carita animo={elegida.animo} className="size-full" />}
              vacia={<SinCarita />}
              className="grid w-full max-w-80 grid-cols-10 gap-1"
              casilla="aspect-square w-full"
            />
          ) : (
            <p className="text-sm text-suave">Sin cifra publicada.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-borde bg-superficie p-4 sm:p-6">
        <h3 className="text-lg font-semibold">Usuarios que sí recomendarían su EPS</h3>
        <p className="text-sm text-suave">
          Porcentaje de usuarios encuestados en todo el país. Cada carita vale {PUNTOS_POR_CARITA} puntos
          porcentuales.
        </p>
        <ul className="mt-4 divide-y divide-borde">
          {ordenadas.map((f) => (
            <li
              key={nombreDe(f)}
              className="grid gap-2 py-2.5 md:grid-cols-[15rem_minmax(0,max-content)_auto] md:items-center md:gap-4"
            >
              <span className="text-sm font-semibold">{nombreDe(f)}</span>
              {f.valor !== null ? (
                <Hilera
                  valor={f.valor}
                  paso={PUNTOS_POR_CARITA}
                  puestos={100 / PUNTOS_POR_CARITA}
                  descripcion={`${nombreDe(f)}: ${textoCifra(f)}`}
                  llena={<Carita animo="bueno" className="size-full" />}
                  vacia={<SinCarita />}
                  className="grid grid-cols-10 gap-1 sm:flex sm:flex-wrap"
                  casilla="size-5 lg:size-6"
                />
              ) : (
                <span />
              )}
              <span className="text-sm font-semibold tabular-nums">{textoCifra(f)}</span>
            </li>
          ))}
        </ul>
      </div>
      <Desplegable titulo="Ver la tabla de recomendación">
        <Tabla
          titulo="Usuarios que sí recomendarían su EPS (%)"
          columnas={[{ titulo: "EPS" }, { titulo: "Porcentaje", numerica: true }]}
          filas={ordenadas.map((f) => ({
            clave: nombreDe(f),
            celdas: [nombreDe(f), <Cifra key="v" fila={f} conUnidad={false} />],
          }))}
        />
      </Desplegable>
    </div>
  );
}
