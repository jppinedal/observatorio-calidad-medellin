/** Identidad visual de las series: color fijo y forma propia para no depender del color. */

import type { ClaveTerritorio } from "@/lib/series";

export type Forma = "circulo" | "cuadrado" | "triangulo";

export interface SerieGrafica {
  clave: string;
  nombre: string;
  color: string;
  forma: Forma;
}

export const SERIE: Record<ClaveTerritorio, SerieGrafica> = {
  medellin: { clave: "medellin", nombre: "Medellín", color: "var(--serie-medellin)", forma: "circulo" },
  antioquia: { clave: "antioquia", nombre: "Antioquia", color: "var(--serie-antioquia)", forma: "cuadrado" },
  colombia: { clave: "colombia", nombre: "Colombia", color: "var(--serie-colombia)", forma: "triangulo" },
};

export const SERIES_TERRITORIOS = [SERIE.medellin, SERIE.antioquia, SERIE.colombia];

export function Marca({ forma, color, x, y }: { forma: Forma; color: string; x: number; y: number }) {
  const comunes = { fill: color, stroke: "var(--superficie)", strokeWidth: 1.5 };
  if (forma === "cuadrado") return <rect x={x - 4} y={y - 4} width={8} height={8} {...comunes} />;
  if (forma === "triangulo") {
    return <path d={`M ${x} ${y - 5} L ${x + 5} ${y + 4} L ${x - 5} ${y + 4} Z`} {...comunes} />;
  }
  return <circle cx={x} cy={y} r={4.5} {...comunes} />;
}

export function Leyenda({ series }: { series: SerieGrafica[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Series de la gráfica">
      {series.map((s) => (
        <li key={s.clave} className="inline-flex items-center gap-1.5">
          <svg width="22" height="12" aria-hidden="true">
            <line x1="0" y1="6" x2="22" y2="6" stroke={s.color} strokeWidth="2" />
            <Marca forma={s.forma} color={s.color} x={11} y={6} />
          </svg>
          {s.nombre}
        </li>
      ))}
    </ul>
  );
}
