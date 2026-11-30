/** Cien puntos: cuántos de cada 100 representa un porcentaje. */

import { deCada100 } from "@/lib/formato";

export function Cien({ porcentaje }: { porcentaje: number }) {
  const llenos = deCada100(porcentaje);
  return (
    <figure className="w-24 shrink-0">
      <svg viewBox="0 0 190 190" role="img" aria-label={`Alrededor de ${llenos} de cada 100`} className="w-full">
        {Array.from({ length: 100 }, (_, i) => (
          <circle
            key={i}
            cx={9.5 + (i % 10) * 19}
            cy={9.5 + Math.floor(i / 10) * 19}
            r={7}
            fill={i < llenos ? "var(--marca)" : "currentColor"}
            opacity={i < llenos ? 1 : 0.16}
          />
        ))}
      </svg>
      <figcaption aria-hidden="true" className="tenue mt-1 text-center text-xs">
        ≈ {llenos} de cada 100
      </figcaption>
    </figure>
  );
}
