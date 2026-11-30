/**
 * Barras horizontales en HTML: los nombres largos (EPS, causas) se leen completos en
 * cualquier ancho y cada valor es texto. Si se pasa `alElegir`, cada grupo es un botón.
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
  elegido,
  alElegir,
}: {
  titulo: string;
  unidad: string;
  grupos: GrupoDeBarras[];
  series: SerieGrafica[];
  elegido?: string;
  alElegir?: (clave: string) => void;
}) {
  const maximo = Math.max(0, ...grupos.flatMap((g) => g.valores.map((v) => v.valor ?? 0)));
  const varias = series.length > 1;

  const contenido = (grupo: GrupoDeBarras) => (
    <>
      <span className="block text-sm font-semibold">{grupo.etiqueta}</span>
      {grupo.detalle && <span className="block text-xs text-suave">{grupo.detalle}</span>}
      <span className="mt-1.5 block space-y-0.5">
        {grupo.valores.map(({ serie, valor, texto }) => (
          <span key={serie.clave} className="grid grid-cols-[1fr_auto] items-center gap-3">
            <span aria-hidden="true" className="block h-3">
              <span
                className="crece block h-full rounded-r-[4px]"
                style={{
                  width: maximo && valor ? `${Math.max((valor / maximo) * 100, 0.5)}%` : "0%",
                  background: serie.color,
                }}
              />
            </span>
            <span className="min-w-20 text-right text-sm tabular-nums">
              {varias && <span className="sr-only">{serie.nombre}: </span>}
              {texto}
            </span>
          </span>
        ))}
      </span>
    </>
  );

  return (
    <figure className="rounded-2xl border border-borde bg-superficie p-5">
      <figcaption className="mb-4">
        <span className="block text-lg font-semibold">{titulo}</span>
        <span className="block text-sm text-suave">{unidad}</span>
      </figcaption>
      {varias && (
        <div className="mb-4">
          <Leyenda series={series} />
        </div>
      )}
      <ul className="space-y-1">
        {grupos.map((grupo) => (
          <li key={grupo.clave}>
            {alElegir ? (
              <button
                type="button"
                aria-pressed={grupo.clave === elegido}
                onClick={() => alElegir(grupo.clave)}
                className="block w-full rounded-lg border-2 border-transparent px-2 py-1.5 text-left transition-colors hover:bg-realce aria-pressed:border-texto aria-pressed:bg-realce"
              >
                {contenido(grupo)}
              </button>
            ) : (
              <div className="rounded-lg px-2 py-1.5 transition-colors hover:bg-realce">{contenido(grupo)}</div>
            )}
          </li>
        ))}
      </ul>
    </figure>
  );
}
