/** Un indicador completo: cifra reciente, ficha, serie en gráfica y tabla. */

import { SerieIndicador } from "@/componentes/graficas/SerieIndicador";
import { filasDe } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { Comparacion } from "./Comparacion";
import { FichaIndicador } from "./FichaIndicador";

export function BloqueIndicador({ ficha, filas }: { ficha: Ficha; filas: Fila[] }) {
  const propias = filasDe(filas, ficha.id);
  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <div className="space-y-3">
        <Comparacion ficha={ficha} filas={propias} titulo="Cifra más reciente" />
        <FichaIndicador ficha={ficha} />
      </div>
      <div className="min-w-0">
        <SerieIndicador ficha={ficha} filas={propias} />
      </div>
    </div>
  );
}
