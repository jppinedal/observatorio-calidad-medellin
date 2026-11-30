"use client";

import { useState } from "react";

import { Selector } from "@/componentes/ui/Selector";
import { fecha, numero } from "@/lib/formato";
import type { Fila } from "@/lib/tipos";

import { Ambulancia } from "./Iconos";

const TIPOS = [
  { clave: "basica", categoria: "AMBULANCIAS · Básica", nombre: "Básicas", color: "#ffffff" },
  { clave: "medicalizada", categoria: "AMBULANCIAS · Medicalizada", nombre: "Medicalizadas", color: "#ffc24d" },
];

/** Una figura por cada ambulancia declarada en Medellín. */
export function Flota({ filas }: { filas: Fila[] }) {
  const [ver, setVer] = useState("todas");
  const tipos = TIPOS.map((t) => ({
    ...t,
    // La más reciente: las filas llegan ordenadas por fecha de corte.
    fila: filas.filter((f) => f.categoria === t.categoria && f.territorio_cod === "05001").at(-1),
  })).filter((t) => t.fila?.valor != null);
  if (tipos.length === 0) return null;
  const corte = tipos[0].fila!.fecha_corte;

  return (
    <div className="tono-sirena space-y-5 rounded-2xl p-5 sm:p-8">
      <div>
        <h3 className="titular text-2xl sm:text-3xl">Las ambulancias declaradas en Medellín</h3>
        <p className="tenue mt-1 text-sm">
          Cada figura es una ambulancia del registro de prestadores, con corte {fecha(corte)}. No son las
          que están en servicio hoy.
        </p>
      </div>
      <div className="rounded-xl bg-black/25 p-3 [&_.antetitulo]:text-[color:var(--tenue)]">
        <Selector
          etiqueta="Resaltar"
          valor={ver}
          alCambiar={setVer}
          opciones={[
            { valor: "todas", texto: "Todas" },
            ...tipos.map((t) => ({ valor: t.clave, texto: t.nombre })),
          ]}
        />
      </div>
      {tipos.map((t) => {
        const cantidad = t.fila!.valor!;
        return (
          <div
            key={t.clave}
            className={`space-y-2 transition-opacity ${ver === "todas" || ver === t.clave ? "" : "opacity-25"}`}
          >
            <p className="flex items-baseline gap-2">
              <span className="cifra text-5xl" style={{ color: t.color }}>
                {numero(cantidad)}
              </span>
              <span className="font-semibold">{t.nombre}</span>
            </p>
            <div
              role="img"
              aria-label={`${numero(cantidad)} ambulancias ${t.nombre.toLowerCase()}`}
              className="flex flex-wrap gap-1"
              style={{ color: t.color }}
            >
              {Array.from({ length: cantidad }, (_, i) => (
                <Ambulancia key={i} className="size-6" />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
