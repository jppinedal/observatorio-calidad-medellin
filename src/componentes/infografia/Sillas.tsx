"use client";

import { useState } from "react";

import { Corte, Excluidos, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { marcaDeEje, pasoDeFigura, periodo as textoPeriodo, unidadVisible } from "@/lib/formato";
import { esTotal, filasDe, TERRITORIOS } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { Hilera } from "./Hilera";
import { SillaEspera } from "./Iconos";

const PERIODOS = 6;

/** Lo que representa una silla, en palabras. */
function valorDeSilla(paso: number, unidad: string): string {
  if (paso === 1 && unidad === "días") return "Cada silla es un día de espera.";
  if (paso === 1 && unidad === "minutos") return "Cada silla es un minuto de espera.";
  if (unidad === "%") {
    return `Cada silla vale ${marcaDeEje(paso)} ${paso === 1 ? "punto porcentual" : "puntos porcentuales"}.`;
  }
  return `Cada silla vale ${marcaDeEje(paso)} ${unidad}.`;
}

/** Hileras de sillas: una por territorio, del mismo periodo y con la misma escala. */
export function Sillas({ ficha, filas }: { ficha: Ficha; filas: Fila[] }) {
  const propias = filasDe(filas, ficha.id).filter(esTotal);
  const periodos = [...new Set(propias.filter((f) => f.territorio_cod === "05001").map((f) => f.periodo))]
    .reverse()
    .slice(0, PERIODOS);
  const [pedido, setPeriodo] = useState("");
  const periodo = periodos.includes(pedido) ? pedido : periodos[0];
  const delPeriodo = propias.filter((f) => f.periodo === periodo);
  const medellin = delPeriodo.find((f) => f.territorio_cod === "05001");
  if (!medellin) return null;

  // La escala es la misma para todos los periodos ofrecidos: así se pueden comparar.
  const maximo = Math.max(0, ...propias.filter((f) => periodos.includes(f.periodo)).map((f) => f.valor ?? 0));
  const espera = ficha.unidad === "días" || ficha.unidad === "minutos";
  // En las esperas una silla nunca vale menos de un día o un minuto; en los porcentajes
  // grandes, cada silla es un punto.
  let paso = pasoDeFigura(maximo);
  if (espera) paso = Math.max(1, paso);
  if (ficha.unidad === "%" && maximo >= 10) paso = 1;
  const puestos = Math.ceil(maximo / paso);
  // En pantallas anchas cada banca cabe en una fila; las muy largas, en dos.
  const columnas = puestos > 36 ? Math.ceil(puestos / 2) : puestos;
  const celdas = Object.fromEntries(
    TERRITORIOS.map((t) => [t.clave, delPeriodo.find((f) => f.territorio_cod === t.codigo)]),
  );

  return (
    <div className="tono-sala space-y-4 rounded-2xl p-4 sm:p-6">
      <div>
        <h3 className="titular text-2xl sm:text-3xl">
          {espera ? "¿Cuánto se espera?" : "La sala de espera en cifras"}
        </h3>
        <p className="tenue mt-1 text-sm">
          {valorDeSilla(paso, ficha.unidad)} Es una escala del dibujo: no son personas ni sillas reales.
        </p>
      </div>
      <Selector
        etiqueta="Periodo de las sillas"
        valor={periodo}
        alCambiar={setPeriodo}
        opciones={periodos.map((p) => ({ valor: p, texto: textoPeriodo(p) }))}
      />
      <ul aria-live="polite" className="space-y-3">
        {TERRITORIOS.map((t) => {
          const fila = celdas[t.clave];
          const valor = fila?.valor ?? null;
          return (
            <li key={t.clave} className="grid gap-3 rounded-xl bg-superficie p-4 sm:grid-cols-[9rem_1fr] sm:items-center">
              <p>
                <span className="cifra block text-4xl">{textoCifra(fila)}</span>
                <span className="mt-1 block text-sm font-semibold">{t.nombre}</span>
              </p>
              {valor === null ? (
                <p className="text-sm text-suave">Sin cifra en este periodo.</p>
              ) : (
                <Hilera
                  valor={valor}
                  paso={paso}
                  puestos={puestos}
                  descripcion={`${t.nombre}: ${textoCifra(fila)} ${unidadVisible(ficha.unidad)}`}
                  llena={<SillaEspera className="size-full" />}
                  vacia={<SillaEspera className="size-full text-texto opacity-12" />}
                  casilla="aspect-square w-full"
                  // La barra bajo las sillas es el travesaño de la banca.
                  className="grid grid-cols-10 gap-x-0.5 gap-y-2 border-b-4 border-texto/70 pb-0.5 md:grid-cols-[repeat(var(--columnas),minmax(0,2rem))]"
                  style={{ color: `var(--serie-${t.clave})`, "--columnas": columnas } as React.CSSProperties}
                />
              )}
            </li>
          );
        })}
      </ul>
      <Corte fila={medellin} />
      <Excluidos celdas={celdas} />
    </div>
  );
}
