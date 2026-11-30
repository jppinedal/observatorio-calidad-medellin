/** Clases para el mapa de coropletas. */

export const CLASES = 5;

/** Límites superiores de cada clase, por cuantiles, sin repetir. */
export function cortes(valores: number[], clases = CLASES): number[] {
  const ordenados = [...valores].sort((a, b) => a - b);
  if (ordenados.length === 0) return [];
  const limites: number[] = [];
  for (let i = 1; i <= clases; i += 1) {
    const posicion = Math.ceil((i / clases) * ordenados.length) - 1;
    limites.push(ordenados[posicion]);
  }
  return [...new Set(limites)];
}

/** Índice de clase (desde 0) de un valor según los límites. */
export function claseDe(valor: number, limites: number[]): number {
  const indice = limites.findIndex((limite) => valor <= limite);
  return indice === -1 ? Math.max(limites.length - 1, 0) : indice;
}
