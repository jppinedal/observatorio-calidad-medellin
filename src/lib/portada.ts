/** Las cifras de la portada del inicio: elige filas publicadas; no calcula nada. */

import { filasDe, ultima } from "./series";
import type { Fila } from "./tipos";

export type ClaveEscena = "urgencias" | "mortalidad" | "seguridad" | "experiencia";

export interface Escena {
  clave: ClaveEscena;
  nombre: string;
  ruta: string;
  /** Frase que explica la cifra. */
  texto: string;
  /** Solo lo que el navegador necesita de la fila. */
  fila: Pick<Fila, "valor" | "suprimido" | "unidad" | "periodo" | "fecha_corte" | "es_preliminar">;
}

export const INDICADOR_DE_CAUSAS = "mortalidad_gran_causa_defunciones";
const CIRCULATORIO = "Enfermedades del sistema circulatorio";

/** Una escena por tema, en orden. La que no tenga dato publicado se omite. */
export function escenasDe(filas: Fila[]): Escena[] {
  // Muertes del último año definitivo: un año parcial se leería como una caída.
  const circulatorio = filasDe(filas, INDICADOR_DE_CAUSAS, "05001")
    .filter((f) => f.categoria === CIRCULATORIO && !f.es_preliminar)
    .at(-1);
  const reciente = (indicador: string) => ultima(filas, indicador, "05001");

  // En el mismo orden del menú.
  const temas: [ClaveEscena, string, Fila | undefined, string][] = [
    [
      "seguridad",
      "Seguridad",
      reciente("res256_p214_reingreso_15d"),
      "reingresos en menos de 15 días por cada 1.000 egresos",
    ],
    [
      "mortalidad",
      "Mortalidad",
      circulatorio,
      "muertes de residentes por enfermedades del sistema circulatorio",
    ],
    [
      "urgencias",
      "Urgencias",
      reciente("res256_p310_triage2"),
      "minutos de espera, en promedio, en Triage II",
    ],
    [
      "experiencia",
      "Experiencia",
      reciente("res256_p314_satisfaccion"),
      "de satisfacción global con la IPS, según encuestas de las instituciones",
    ],
  ];

  return temas.flatMap(([clave, nombre, fila, texto]) => {
    if (!fila) return [];
    const { valor, suprimido, unidad, periodo, fecha_corte, es_preliminar } = fila;
    return [
      {
        clave,
        nombre,
        ruta: `/${clave}/`,
        texto,
        fila: { valor, suprimido, unidad, periodo, fecha_corte, es_preliminar },
      },
    ];
  });
}
