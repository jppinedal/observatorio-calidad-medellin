/**
 * Barras horizontales en HTML: los nombres largos (EPS, causas) se leen completos en
 * cualquier ancho y cada valor es texto.
 */

import { Leyenda, type SerieGrafica } from "./Series";

export interface GrupoDeBarras {
  clave: string;
  etiqueta: string;
  detalle?: string;
  valores: { serie: SerieGrafica; valor: number | null; texto: string }[];
}

export function Barras({
  titulo,
  unidad,
  grupos,
  series,
}: {
  titulo: string;
  unidad: string;
  grupos: GrupoDeBarras[];
  series: SerieGrafica[];
}) {
  const maximo = Math.max(0, ...grupos.flatMap((g) => g.valores.map((v) => v.valor ?? 0)));
  const varias = series.length > 1;
  return (
    <figure className="rounded-lg border border-borde bg-superficie p-3">
      <figcaption className="mb-3">
        <span className="block font-semibold">{titulo}</span>
        <span className="block text-sm text-suave">{unidad}</span>
      </figcaption>
      {varias && (
        <div className="mb-3">
          <Leyenda series={series} />
        </div>
      )}
      <ul className="space-y-3">
        {grupos.map((grupo) => (
          <li key={grupo.clave}>
            <p className="text-sm font-medium">{grupo.etiqueta}</p>
            {grupo.detalle && <p className="text-xs text-suave">{grupo.detalle}</p>}
            <ul className="mt-1 space-y-0.5">
              {grupo.valores.map(({ serie, valor, texto }) => (
                <li key={serie.clave} className="grid grid-cols-[1fr_auto] items-center gap-2">
                  <span aria-hidden="true" className="block h-3 w-full">
                    <span
                      className="block h-full rounded-r"
                      style={{
                        width: maximo && valor ? `${Math.max((valor / maximo) * 100, 0.5)}%` : "0%",
                        background: serie.color,
                      }}
                    />
                  </span>
                  <span className="min-w-24 text-right text-sm tabular-nums">
                    {varias && <span className="sr-only">{serie.nombre}: </span>}
                    {texto}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </figure>
  );
}
