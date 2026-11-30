/** Un indicador completo: mosaico con la cifra reciente, ficha, gráfica y tabla. */

import { SerieIndicador } from "@/componentes/graficas/SerieIndicador";
import { Mosaico, type Tono } from "@/componentes/visual/Mosaico";
import { filasDe } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { FichaIndicador } from "./FichaIndicador";

export function BloqueIndicador({
  ficha,
  filas,
  tono = "tinta",
  cien = false,
}: {
  ficha: Ficha;
  filas: Fila[];
  tono?: Tono;
  cien?: boolean;
}) {
  const propias = filasDe(filas, ficha.id);
  return (
    <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-3">
        <Mosaico ficha={ficha} filas={propias} tono={tono} cien={cien} antetitulo="Cifra más reciente" />
        <FichaIndicador ficha={ficha} />
      </div>
      <div className="min-w-0">
        <SerieIndicador ficha={ficha} filas={propias} />
      </div>
    </div>
  );
}
