"use client";

import { useMemo, useState } from "react";

import { MapaComunas, type ValorComuna } from "@/componentes/mapa/MapaComunas";
import { Cifra, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import { Chispa } from "@/componentes/visual/Chispa";
import { numero } from "@/lib/formato";
import { claseDe, cortes } from "@/lib/mapa";
import type { Comunas } from "@/lib/servidor";
import type { Fila } from "@/lib/tipos";

/** Trazos de la evolución de una comuna: los años sin tasa cortan la línea. */
function evolucion(filas: Fila[]): [number, number][][] {
  const salida: [number, number][][] = [[]];
  filas.forEach((f, i) => {
    if (f.valor === null) salida.push([]);
    else salida[salida.length - 1].push([i, f.valor]);
  });
  return salida.filter((trazo) => trazo.length > 0);
}

export function MapaMortalidad({ geojson, filas }: { geojson: Comunas; filas: Fila[] }) {
  const anios = [...new Set(filas.map((f) => f.periodo))].sort().reverse();
  const [anio, setAnio] = useState(anios[0]);
  const [elegida, setElegida] = useState("");

  // La escala es la misma para todos los años: así los colores se pueden comparar.
  const limites = useMemo(
    () => cortes(filas.flatMap((f) => (f.valor === null ? [] : [f.valor]))),
    [filas],
  );
  const delAnio = useMemo(
    () => filas.filter((f) => f.periodo === anio).sort((a, b) => (b.valor ?? -1) - (a.valor ?? -1)),
    [filas, anio],
  );
  const valores = useMemo(
    () =>
      Object.fromEntries(
        delAnio.map((f): [string, ValorComuna] => [
          f.territorio_cod,
          f.valor === null
            ? { clase: null, texto: "sin tasa publicada" }
            : {
                clase: claseDe(f.valor, limites),
                texto: `${numero(f.valor, 1)} por 100.000 habitantes en ${anio}`,
              },
        ]),
      ),
    [delAnio, limites, anio],
  );

  const masAltas = useMemo(() => delAnio.filter((f) => f.valor !== null).slice(0, 5), [delAnio]);
  const numeradas = useMemo(() => masAltas.map((f) => f.territorio_cod), [masAltas]);
  const comuna = delAnio.find((f) => f.territorio_cod === elegida);
  const historia = filas
    .filter((f) => f.territorio_cod === elegida)
    .sort((a, b) => a.periodo.localeCompare(b.periodo));

  return (
    <div className="space-y-4">
      <Selector
        etiqueta="Año del mapa"
        valor={anio}
        alCambiar={setAnio}
        opciones={anios.map((a) => ({ valor: a, texto: a }))}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-3">
          <MapaComunas
            geojson={geojson}
            valores={valores}
            elegida={elegida}
            alElegir={setElegida}
            numeradas={numeradas}
            titulo={`Mapa de Medellín: mortalidad general por comuna y corregimiento, ${anio}`}
          />
          <div className="tono-duelo rounded-2xl p-5">
            <h3 className="titular text-xl">Las cinco tasas más altas de {anio}</h3>
            <p className="tenue mt-1 text-xs">
              Son los números del mapa. La tasa no está ajustada por edad: sube donde viven más personas
              mayores y no califica la atención.
            </p>
            <ol className="mt-3 space-y-1">
              {masAltas.map((f, i) => (
                <li key={f.territorio_cod}>
                  <button
                    type="button"
                    aria-pressed={f.territorio_cod === elegida}
                    onClick={() => setElegida(f.territorio_cod)}
                    className="flex w-full items-center gap-3 rounded-lg border-2 border-transparent px-2 py-1.5 text-left hover:bg-black/25 aria-pressed:border-current aria-pressed:bg-black/25"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#111113] text-xs font-semibold text-white"
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-sm">{f.territorio}</span>
                    <span className="cifra text-xl">{textoCifra({ ...f, unidad: "" })}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-sm font-semibold">Defunciones por 100.000 habitantes</p>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {limites.map((limite, i) => (
                <li key={limite} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block size-3.5 rounded-sm border border-borde"
                    style={{ background: `var(--mapa-${i + 1})` }}
                  />
                  {i === 0
                    ? `Hasta ${numero(limite, 1)}`
                    : `Más de ${numero(limites[i - 1], 1)} hasta ${numero(limite, 1)}`}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div aria-live="polite" className="tono-tinta space-y-3 rounded-2xl p-5">
            {comuna ? (
              <>
                <p className="antetitulo tenue">{anio}</p>
                <p className="text-lg font-semibold leading-snug">{comuna.territorio}</p>
                <p>
                  <span className="cifra block text-5xl">{textoCifra({ ...comuna, unidad: "" })}</span>
                  <span className="tenue mt-2 block text-xs">
                    por 100.000 habitantes
                    {comuna.numerador !== null && !comuna.suprimido
                      ? ` · ${numero(comuna.numerador)} defunciones`
                      : ""}
                  </span>
                </p>
                <Chispa
                  trazos={evolucion(historia)}
                  puntos={historia.length}
                  descripcion={`Evolución de la comuna, ${historia[0]?.periodo} a ${historia.at(-1)?.periodo}`}
                />
              </>
            ) : (
              <p className="tenue text-sm">
                Elija una comuna en el mapa o en la tabla para ver su cifra y su evolución.
              </p>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto rounded-2xl border border-borde bg-superficie p-3">
            <Tabla
              titulo={`Tasa por comuna y corregimiento, ${anio}`}
              columnas={[
                { titulo: "Comuna o corregimiento" },
                { titulo: "Tasa", numerica: true },
                { titulo: "Defunciones", numerica: true },
              ]}
              filas={delAnio.map((f) => ({
                clave: f.territorio_cod,
                celdas: [
                  <button
                    key="c"
                    type="button"
                    aria-pressed={f.territorio_cod === elegida}
                    onClick={() => setElegida(f.territorio_cod)}
                    className="text-left underline-offset-4 hover:underline aria-pressed:font-semibold aria-pressed:underline"
                  >
                    {f.territorio}
                  </button>,
                  <Cifra key="t" fila={f} conUnidad={false} />,
                  f.suprimido ? "Oculto" : f.numerador === null ? "Sin dato" : numero(f.numerador),
                ],
              }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
