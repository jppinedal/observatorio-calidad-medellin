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

import { Marca, type SerieGrafica } from "./Series";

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
    <div className="rounded-xl bg-tinta p-3 text-sm text-sobre-tinta shadow-lg">
      <p className="antetitulo opacity-75">{label}</p>
      <ul className="mt-1 space-y-0.5">
        {series.map((s) => {
          const entrada = payload.find(
            (p) => (p.dataKey === s.clave || p.dataKey === `${s.clave}_antes`) && typeof p.value === "number",
          );
          if (!entrada) return null;
          return (
            <li key={s.clave} className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-1 w-4 rounded-full" style={{ background: s.color }} />
              <strong className="tabular-nums">{valorFormateado(entrada.value as number, unidad)}</strong>
              <span className="opacity-75">{s.nombre}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Las series y su leyenda las maneja quien la usa. */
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
  // Medellín se dibuja al final para que quede encima.
  const claves = [...series].reverse().flatMap((s) =>
    etiquetaQuiebre ? [{ ...s, dato: `${s.clave}_antes` }, { ...s, dato: s.clave }] : [{ ...s, dato: s.clave }],
  );
  // El rótulo del quiebre se escribe hacia el lado donde hay espacio.
  const quiebreALaDerecha = datos.findIndex((d) => d.etiqueta === etiquetaQuiebre) >= datos.length / 2;
  // Solo se rotula el último valor de Medellín; el resto se lee en el eje, al pasar y en la tabla.
  const ultimo = datos.reduce((n, d, i) => (typeof d.medellin === "number" ? i : n), -1);

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
        <LineChart data={datos} margin={{ top: 26, right: 20, bottom: 4, left: 0 }} title={titulo}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="etiqueta" minTickGap={16} interval="preserveStartEnd" tickMargin={8} />
          <YAxis width={56} tickFormatter={marcaDeEje} domain={[0, "auto"]} />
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
              strokeWidth={c.clave === "medellin" ? 3 : 2}
              strokeLinecap="round"
              connectNulls={false}
              isAnimationActive={false}
              activeDot={{ r: 7, stroke: "var(--superficie)", strokeWidth: 2 }}
              dot={({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) => {
                const valor = datos[index ?? 0]?.[c.dato];
                if (typeof cx !== "number" || typeof cy !== "number" || typeof valor !== "number") {
                  return <g key={`${c.dato}-${index}`} />;
                }
                return (
                  <g key={`${c.dato}-${index}`}>
                    <Marca forma={c.forma} color={c.color} x={cx} y={cy} />
                    {c.dato === "medellin" && index === ultimo && (
                      <text x={cx + 6} y={cy - 12} textAnchor="end" fill="var(--texto)" fontSize={13} fontWeight={600}>
                        {valorFormateado(valor, unidad)}
                      </text>
                    )}
                  </g>
                );
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
