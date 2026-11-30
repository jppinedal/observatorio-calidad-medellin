/** Cruza dos campos de las filas: uno da las filas de la tabla y otro las columnas. */

import type { Fila } from "@/lib/tipos";

import { Cifra } from "./Bloques";
import { Tabla } from "./Tabla";

export function TablaCruzada({
  titulo,
  encabezado,
  filas,
  porFila,
  porColumna,
  textoColumna = (valor) => valor,
  ordenColumnas,
}: {
  titulo: string;
  /** Título de la primera columna. */
  encabezado: string;
  filas: Fila[];
  porFila: (f: Fila) => string;
  porColumna: (f: Fila) => string;
  textoColumna?: (valor: string) => string;
  /** Orden de las columnas cuando el alfabético no sirve. */
  ordenColumnas?: string[];
}) {
  const renglones = [...new Set(filas.map(porFila))];
  const presentes = new Set(filas.map(porColumna));
  const columnas = ordenColumnas?.filter((c) => presentes.has(c)) ?? [...presentes].sort();
  const celdas = new Map(filas.map((f) => [JSON.stringify([porFila(f), porColumna(f)]), f]));
  return (
    <Tabla
      titulo={titulo}
      columnas={[{ titulo: encabezado }, ...columnas.map((c) => ({ titulo: textoColumna(c), numerica: true }))]}
      filas={renglones.map((renglon) => ({
        clave: renglon,
        celdas: [
          renglon,
          ...columnas.map((columna) => (
            <Cifra key={columna} fila={celdas.get(JSON.stringify([renglon, columna]))} conUnidad={false} />
          )),
        ],
      }))}
    />
  );
}
