import type { Compacto } from "./tipos";

/** Convierte el JSON compacto del ETL en una lista de objetos. */
export function expandir<T>({ comunes, columnas, filas }: Compacto): T[] {
  return filas.map((fila) => {
    const objeto: Record<string, unknown> = { ...comunes };
    columnas.forEach((nombre, i) => {
      objeto[nombre] = fila[i];
    });
    return objeto as T;
  });
}
