/**
 * Quiénes hicieron el proyecto. Los correos de contacto solo están en el README: el sitio
 * muestra los nombres. Una prueba comprueba que el README acredite a los mismos autores.
 */

export const CREDITOS = {
  reto: "Reto Datos Abiertos con IA",
  catedra: "Cátedra TI",
  universidad: "Universidad Nacional de Colombia, Sede Medellín",
  // Año en que se hizo el trabajo; no es un dato del observatorio.
  anio: 2026,
  autores: [
    "Andres Felipe Arismendi Alzate",
    "Jeferson Orley Restrepo Bedoya",
    "Jose Luis Rueda Mayorga",
    "Juan Pablo Pineda Lopera",
  ],
} as const;

/** «Reto Datos Abiertos con IA · Cátedra TI · Universidad Nacional de Colombia, Sede Medellín · 2026» */
export const LINEA_DE_CREDITOS = [CREDITOS.reto, CREDITOS.catedra, CREDITOS.universidad, CREDITOS.anio].join(" · ");
