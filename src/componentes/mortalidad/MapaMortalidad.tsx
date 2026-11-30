"use client";

import { useMemo, useState } from "react";

import { MapaComunas, type ValorComuna } from "@/componentes/mapa/MapaComunas";
import { Cifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import { numero } from "@/lib/formato";
import { claseDe, cortes } from "@/lib/mapa";
import type { Comunas } from "@/lib/servidor";
import type { Fila } from "@/lib/tipos";

export function MapaMortalidad({ geojson, filas }: { geojson: Comunas; filas: Fila[] }) {
  const anios = [...new Set(filas.map((f) => f.periodo))].sort().reverse();
  const [anio, setAnio] = useState(anios[0]);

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

  return (
    <div className="space-y-3">
      <Selector
        etiqueta="Año del mapa"
        valor={anio}
        alCambiar={setAnio}
        opciones={anios.map((a) => ({ valor: a, texto: a }))}
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-3">
          <MapaComunas
            geojson={geojson}
            valores={valores}
            titulo={`Mapa de Medellín: mortalidad general por comuna y corregimiento, ${anio}`}
          />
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
        <div className="max-h-[34rem] overflow-y-auto">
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
                f.territorio,
                <Cifra key="t" fila={f} conUnidad={false} />,
                f.suprimido ? "Oculto" : f.numerador === null ? "Sin dato" : numero(f.numerador),
              ],
            }))}
          />
        </div>
      </div>
    </div>
  );
}
