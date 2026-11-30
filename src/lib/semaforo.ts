/**
 * Semáforo de Medellín frente a la línea nacional.
 *
 * Es un criterio de lectura del observatorio, no una calificación oficial: si la diferencia
 * relativa no supera la tolerancia se considera similar. Solo compara cifras del mismo
 * periodo y no juzga indicadores neutros.
 */

import type { Fila, Sentido } from "./tipos";

export const TOLERANCIA = 0.05;

export type Estado = "mejor" | "similar" | "peor" | "sin_juicio" | "sin_dato";

export const ETIQUETAS: Record<Estado, string> = {
  mejor: "Mejor que el país",
  similar: "Similar al país",
  peor: "Peor que el país",
  sin_juicio: "Sin semáforo",
  sin_dato: "Sin comparación",
};

export function semaforo(local: Fila | undefined, nacional: Fila | undefined, sentido: Sentido): Estado {
  if (sentido === "neutro") return "sin_juicio";
  if (local?.valor == null || nacional?.valor == null || local.periodo !== nacional.periodo) {
    return "sin_dato";
  }
  const diferencia =
    nacional.valor === 0
      ? Math.sign(local.valor) * Number.POSITIVE_INFINITY || 0
      : (local.valor - nacional.valor) / nacional.valor;
  if (Math.abs(diferencia) <= TOLERANCIA) return "similar";
  const esMayor = diferencia > 0;
  return esMayor === (sentido === "mayor_es_mejor") ? "mejor" : "peor";
}
