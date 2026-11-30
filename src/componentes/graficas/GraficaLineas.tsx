"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { marcaDeEje, valorFormateado } from "@/lib/formato";
import type { PuntoDeGrafica } from "@/lib/series";

import { Leyenda, Marca, type SerieGrafica } from "./Series";

interface PropsTooltip {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{ dataKey?: unknown; value?: unknown }>;
}

function Detalle({
  active,
  label,
  payload,
  series,
  unidad,
}: PropsTooltip & { series: SerieGrafica[]; unidad: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-borde bg-superficie p-2 text-sm shadow">
      <p className="font-semibold">{label}</p>
      <ul>
        {series.map((s) => {
          const entrada = payload.find(
            (p) => (p.dataKey === s.clave || p.dataKey === `${s.clave}_antes`) && typeof p.value === "number",
          );
          if (!entrada) return null;
          return (
            <li key={s.clave} className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-0.5 w-3" style={{ background: s.color }} />
              <strong>{valorFormateado(entrada.value as number, unidad)}</strong>
              <span className="text-suave">{s.nombre}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function GraficaLineas({
  titulo,
  datos,
  series,
  unidad,
  etiquetaQuiebre,
}: {
  titulo: string;
  datos: PuntoDeGrafica[];
  series: SerieGrafica[];
  unidad: string;
  /** Etiqueta del primer periodo posterior a un quiebre de serie, si lo hay. */
  etiquetaQuiebre?: string;
}) {
  const claves = series.flatMap((s) =>
    etiquetaQuiebre ? [{ ...s, dato: `${s.clave}_antes` }, { ...s, dato: s.clave }] : [{ ...s, dato: s.clave }],
  );
  // El rótulo del quiebre se escribe hacia el lado donde hay espacio.
  const quiebreALaDerecha = datos.findIndex((d) => d.etiqueta === etiquetaQuiebre) >= datos.length / 2;

  return (
    <figure className="grafica rounded-lg border border-borde bg-superficie p-3">
      <figcaption className="mb-2">
        <span className="block font-semibold">{titulo}</span>
        <span className="block text-sm text-suave">
          {unidad}. Las cifras exactas están en la tabla de abajo.
        </span>
      </figcaption>
      <Leyenda series={series} />
      <div className="mt-2 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 288 }}>
          <LineChart data={datos} margin={{ top: 16, right: 12, bottom: 4, left: 0 }} title={titulo}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="etiqueta" minTickGap={16} interval="preserveStartEnd" tickMargin={6} />
            <YAxis width={64} tickFormatter={marcaDeEje} domain={[0, "auto"]} />
            <Tooltip content={(props) => <Detalle {...(props as PropsTooltip)} series={series} unidad={unidad} />} />
            {etiquetaQuiebre && (
              <ReferenceLine
                x={etiquetaQuiebre}
                label={{
                  value: "Cambio de serie",
                  position: quiebreALaDerecha ? "insideTopRight" : "insideTopLeft",
                }}
              />
            )}
            {claves.map((c) => (
              <Line
                key={c.dato}
                dataKey={c.dato}
                name={c.nombre}
                stroke={c.color}
                strokeWidth={2}
                connectNulls={false}
                isAnimationActive={false}
                dot={({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) =>
                  typeof cx === "number" && typeof cy === "number" && typeof datos[index ?? 0]?.[c.dato] === "number" ? (
                    <Marca key={`${c.dato}-${index}`} forma={c.forma} color={c.color} x={cx} y={cy} />
                  ) : (
                    <g key={`${c.dato}-${index}`} />
                  )
                }
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
