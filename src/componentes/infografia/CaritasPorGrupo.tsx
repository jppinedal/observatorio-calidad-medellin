/**
 * Reclamos dibujados con caritas: por cada grupo (una EPS o un motivo), una hilera por serie.
 * El color identifica el territorio; el gesto, que se trata de reclamos.
 */

import { Leyenda } from "@/componentes/graficas/Series";
import type { GrupoDeBarras } from "@/componentes/graficas/Barras";
import type { SerieGrafica } from "@/componentes/graficas/Series";
import { marcaDeEje, pasoDeFigura } from "@/lib/formato";

import { Carita, SinCarita } from "./Carita";
import { Hilera } from "./Hilera";

const MAXIMO_DE_CARITAS = 20;

export function CaritasPorGrupo({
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
  const paso = pasoDeFigura(maximo, MAXIMO_DE_CARITAS);
  const puestos = Math.ceil(maximo / paso);
  const varias = series.length > 1;

  return (
    <figure className="rounded-2xl border border-borde bg-superficie p-4 sm:p-6">
      <figcaption className="mb-4">
        <span className="block text-lg font-semibold">{titulo}</span>
        <span className="block text-sm text-suave">
          {unidad}. Cada carita vale {marcaDeEje(paso)}; es una escala del dibujo.
        </span>
      </figcaption>
      {varias && (
        <div className="mb-4">
          <Leyenda series={series} />
        </div>
      )}
      <ul className="divide-y divide-borde">
        {grupos.map((grupo) => (
          <li key={grupo.clave} className="py-3">
            <p className="text-sm font-semibold">{grupo.etiqueta}</p>
            {grupo.detalle && <p className="text-xs text-suave">{grupo.detalle}</p>}
            <ul className="mt-2 space-y-1.5">
              {grupo.valores.map(({ serie, valor, texto }) => (
                <li
                  key={serie.clave}
                  className="grid grid-cols-[minmax(0,max-content)_auto] items-center gap-3"
                >
                  {valor !== null ? (
                    <Hilera
                      valor={valor}
                      paso={paso}
                      puestos={puestos}
                      descripcion={`${varias ? `${serie.nombre}: ` : ""}${texto}`}
                      llena={<Carita animo="malo" color={serie.color} className="size-full" />}
                      vacia={<SinCarita />}
                      className="grid grid-cols-10 gap-1 sm:flex sm:flex-wrap"
                      casilla="size-5 lg:size-6"
                    />
                  ) : (
                    <span />
                  )}
                  <span className="text-sm font-semibold tabular-nums">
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
