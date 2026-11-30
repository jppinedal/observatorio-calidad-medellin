/** Tres barras sobre la misma base para comparar territorios; cada una con su cifra en texto. */

import { textoCifra, type Dato } from "@/componentes/ui/Bloques";

export interface BarraComparada {
  nombre: string;
  fila: Dato | undefined;
  /** La barra destacada (Medellín). */
  principal?: boolean;
}

export function BarrasComparadas({ barras }: { barras: BarraComparada[] }) {
  const maximo = Math.max(0, ...barras.map((b) => b.fila?.valor ?? 0));
  return (
    <ul className="space-y-1.5">
      {barras.map(({ nombre, fila, principal }) => (
        <li key={nombre} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2 text-xs">
          <span className={principal ? "font-semibold" : "tenue"}>{nombre}</span>
          <span aria-hidden="true" className="block h-2.5">
            <span
              className="crece block h-full rounded-r-[4px]"
              style={{
                width: maximo && fila?.valor ? `${Math.max((fila.valor / maximo) * 100, 1)}%` : "0%",
                background: principal ? "var(--marca)" : "currentColor",
                opacity: principal ? 1 : 0.38,
              }}
            />
          </span>
          <span className={`min-w-12 text-right tabular-nums ${principal ? "font-semibold" : ""}`}>
            {textoCifra(fila)}
          </span>
        </li>
      ))}
    </ul>
  );
}
