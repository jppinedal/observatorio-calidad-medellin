"use client";

import { useState } from "react";

import { Advertencia, Cifra, Insignia } from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { Tabla } from "@/componentes/ui/Tabla";
import { numero, periodo as textoPeriodo } from "@/lib/formato";
import { datosDeLineas, reportesExcluidos, serieComparada, TERRITORIOS, type Punto } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { GraficaLineas } from "./GraficaLineas";
import { Marca, SERIES_TERRITORIOS, type SerieGrafica } from "./Series";

export function TablaDeSerie({
  titulo,
  puntos,
  tituloVisible = false,
}: {
  titulo: string;
  puntos: Punto[];
  tituloVisible?: boolean;
}) {
  const presentes = TERRITORIOS.filter((t) => puntos.some((p) => p.celdas[t.clave]));
  const conExcluidos = puntos.some((p) => reportesExcluidos(p.celdas).length > 0);
  return (
    <Tabla
      titulo={titulo}
      tituloVisible={tituloVisible}
      columnas={[
        { titulo: "Periodo" },
        ...presentes.map((t) => ({ titulo: t.nombre, numerica: true })),
        ...(conExcluidos ? [{ titulo: "Reportes excluidos" }] : []),
      ]}
      filas={[...puntos].reverse().map((p) => ({
        clave: p.periodo,
        celdas: [
          <span key="p">
            {textoPeriodo(p.periodo)} {p.preliminar && <Insignia>preliminar</Insignia>}
          </span>,
          ...presentes.map((t) => <Cifra key={t.clave} fila={p.celdas[t.clave]} conUnidad={false} />),
          ...(conExcluidos
            ? [
                reportesExcluidos(p.celdas)
                  .map((e) => `${e.nombre} ${numero(e.reportes)}`)
                  .join(", ") || "Ninguno",
              ]
            : []),
        ],
      }))}
    />
  );
}

function Muestra({ serie }: { serie: SerieGrafica }) {
  return (
    <svg width="22" height="12" aria-hidden="true">
      <line x1="0" y1="6" x2="22" y2="6" stroke={serie.color} strokeWidth="2.5" />
      <Marca forma={serie.forma} color={serie.color} x={11} y={6} />
    </svg>
  );
}

/** Serie de un indicador para los tres territorios: gráfica con filtros y tabla equivalente. */
export function SerieIndicador({ ficha, filas, titulo }: { ficha: Ficha; filas: Fila[]; titulo?: string }) {
  const [ocultas, setOcultas] = useState<string[]>([]);
  const [soloNueva, setSoloNueva] = useState(false);

  const todos = serieComparada(filas, ficha.id, ficha.quiebre_serie?.desde);
  if (todos.length === 0) return <p>No hay datos publicados para este indicador.</p>;

  const hayQuiebre =
    Boolean(ficha.quiebre_serie) &&
    todos.some((p) => p.despuesDelQuiebre) &&
    todos.some((p) => !p.despuesDelQuiebre);
  const anioDelQuiebre = ficha.quiebre_serie?.desde.slice(0, 4);
  const puntos = hayQuiebre && soloNueva ? todos.filter((p) => p.despuesDelQuiebre) : todos;
  const trasQuiebre = hayQuiebre && !soloNueva ? puntos.find((p) => p.despuesDelQuiebre) : undefined;
  const presentes = SERIES_TERRITORIOS.filter((s) =>
    todos.some((p) => p.celdas[s.clave as keyof Punto["celdas"]]),
  );
  const visibles = presentes.filter((s) => !ocultas.includes(s.clave));
  const nombre = titulo ?? ficha.nombre;

  return (
    <div className="space-y-3">
      {hayQuiebre && ficha.quiebre_serie && (
        <Advertencia titulo={`Cambio de serie en ${anioDelQuiebre}`}>{ficha.quiebre_serie.nota}</Advertencia>
      )}
      <figure className="grafica rounded-2xl border border-borde bg-superficie p-4 sm:p-5">
        <figcaption>
          <span className="block text-lg font-semibold">{nombre}</span>
          <span className="block text-sm text-suave">
            {ficha.unidad}. Las cifras exactas están en la tabla de abajo.
          </span>
        </figcaption>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Series de la gráfica" className="flex flex-wrap gap-2">
            {presentes.map((serie) =>
              serie.clave === "medellin" ? (
                <span key={serie.clave} className="inline-flex min-h-10 items-center gap-2 px-1 text-sm font-semibold">
                  <Muestra serie={serie} />
                  {serie.nombre}
                </span>
              ) : (
                <button
                  key={serie.clave}
                  type="button"
                  aria-pressed={!ocultas.includes(serie.clave)}
                  onClick={() =>
                    setOcultas((antes) =>
                      antes.includes(serie.clave)
                        ? antes.filter((c) => c !== serie.clave)
                        : [...antes, serie.clave],
                    )
                  }
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-borde px-3 text-sm aria-[pressed=false]:line-through aria-[pressed=false]:opacity-60 aria-pressed:bg-realce"
                >
                  <Muestra serie={serie} />
                  {serie.nombre}
                </button>
              ),
            )}
          </div>
          {hayQuiebre && (
            <div role="group" aria-label="Periodo de la gráfica" className="ml-auto flex flex-wrap gap-2">
              <button type="button" aria-pressed={!soloNueva} onClick={() => setSoloNueva(false)} className="pildora">
                Toda la serie
              </button>
              <button type="button" aria-pressed={soloNueva} onClick={() => setSoloNueva(true)} className="pildora">
                Desde {anioDelQuiebre}
              </button>
            </div>
          )}
        </div>

        <GraficaLineas
          titulo={nombre}
          datos={datosDeLineas(puntos, textoPeriodo)}
          series={visibles}
          unidad={ficha.unidad}
          etiquetaQuiebre={trasQuiebre ? textoPeriodo(trasQuiebre.periodo) : undefined}
        />
      </figure>
      <Desplegable titulo="Ver la tabla de datos">
        <div className="max-h-96 overflow-y-auto">
          <TablaDeSerie titulo={`Datos de ${nombre} (${ficha.unidad})`} puntos={todos} />
        </div>
      </Desplegable>
    </div>
  );
}
