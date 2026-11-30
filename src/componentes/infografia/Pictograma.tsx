/** Isotipo estadístico: cada figura representa la misma cantidad; la última, su parte. */

import { figuras } from "@/lib/formato";

import type { PropsIcono } from "./Iconos";

export function Pictograma({
  cantidad,
  porFigura,
  Icono,
  descripcion,
  tamano = "size-6",
}: {
  cantidad: number;
  porFigura: number;
  Icono: (props: PropsIcono) => React.ReactNode;
  /** Texto que leen los lectores de pantalla en lugar de las figuras. */
  descripcion: string;
  tamano?: string;
}) {
  const { completas, resto } = figuras(cantidad, porFigura);
  return (
    <div role="img" aria-label={descripcion} className="flex flex-wrap gap-1">
      {Array.from({ length: completas }, (_, i) => (
        <Icono key={i} className={tamano} />
      ))}
      {resto > 0.02 && (
        <span className={`relative inline-block ${tamano}`}>
          <Icono className={`${tamano} opacity-25`} />
          <span className="absolute inset-0" style={{ clipPath: `inset(0 ${(1 - resto) * 100}% 0 0)` }}>
            <Icono className={tamano} />
          </span>
        </span>
      )}
    </div>
  );
}
