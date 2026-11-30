/** Selección y ordenamiento de cifras. Aquí no se calcula ni se estima ningún dato nuevo. */

import type { Fila } from "./tipos";

export const TERRITORIOS = [
  { codigo: "05001", clave: "medellin", nombre: "Medellín" },
  { codigo: "05", clave: "antioquia", nombre: "Antioquia" },
  { codigo: "00", clave: "colombia", nombre: "Colombia" },
] as const;

export type ClaveTerritorio = (typeof TERRITORIOS)[number]["clave"];

/** Filas totales: sin institución, EPS ni categoría. */
export function esTotal(f: Fila): boolean {
  return !f.ips_codigo_habilitacion && !f.eps && !f.categoria;
}

export function porFecha(a: Fila, b: Fila): number {
  return a.fecha_corte.localeCompare(b.fecha_corte) || a.periodo.localeCompare(b.periodo);
}

export function filasDe(filas: Fila[], indicador: string, territorio?: string): Fila[] {
  return filas
    .filter(
      (f) =>
        f.indicador_id === indicador &&
        (!territorio || f.territorio_cod === territorio),
    )
    .sort(porFecha);
}

/** La cifra más reciente de un territorio (puede estar oculta por privacidad). */
export function ultima(filas: Fila[], indicador: string, territorio: string): Fila | undefined {
  return filasDe(filas, indicador, territorio).filter(esTotal).at(-1);
}

export interface Comparacion {
  periodo: string;
  fecha_corte: string;
  medellin?: Fila;
  antioquia?: Fila;
  colombia?: Fila;
}

/**
 * La cifra más reciente de Medellín junto a Antioquia y Colombia del mismo periodo.
 * Nunca mezcla periodos distintos.
 */
export function comparacionReciente(filas: Fila[], indicador: string): Comparacion | undefined {
  const medellin = ultima(filas, indicador, "05001");
  if (!medellin) return undefined;
  const mismo = (codigo: string) =>
    filasDe(filas, indicador, codigo).find((f) => esTotal(f) && f.periodo === medellin.periodo);
  return {
    periodo: medellin.periodo,
    fecha_corte: medellin.fecha_corte,
    medellin,
    antioquia: mismo("05"),
    colombia: mismo("00"),
  };
}

/** Las filas del acumulado de varios años (como «2023-2025») más reciente. */
export function ultimoAcumulado(filas: Fila[]): Fila[] {
  const ultimo = filas.map((f) => f.periodo).filter((p) => /^\d{4}-\d{4}$/.test(p)).sort().at(-1);
  return filas.filter((f) => f.periodo === ultimo);
}

/** Primer y último periodo presentes en las filas. */
export function extremos(filas: Fila[]): [string, string] | undefined {
  const periodos = filas.map((f) => f.periodo).sort();
  return periodos.length ? [periodos[0], periodos[periodos.length - 1]] : undefined;
}

/** Territorios en los que se excluyeron reportes por inconsistentes. */
export function reportesExcluidos(
  celdas: Partial<Record<ClaveTerritorio, Fila>>,
): { nombre: string; reportes: number }[] {
  return TERRITORIOS.flatMap((t) => {
    const reportes = celdas[t.clave]?.n_excluidos ?? 0;
    return reportes > 0 ? [{ nombre: t.nombre, reportes }] : [];
  });
}

export interface Punto {
  periodo: string;
  fecha_corte: string;
  preliminar: boolean;
  despuesDelQuiebre: boolean;
  celdas: Partial<Record<ClaveTerritorio, Fila>>;
}

/** Une las series de los tres territorios en una lista ordenada de periodos. */
export function serieComparada(filas: Fila[], indicador: string, quiebre?: string): Punto[] {
  const puntos = new Map<string, Punto>();
  for (const territorio of TERRITORIOS) {
    for (const fila of filasDe(filas, indicador, territorio.codigo).filter(esTotal)) {
      let punto = puntos.get(fila.periodo);
      if (!punto) {
        punto = {
          periodo: fila.periodo,
          fecha_corte: fila.fecha_corte,
          preliminar: false,
          despuesDelQuiebre: Boolean(quiebre) && fila.fecha_corte >= `${quiebre}-01`,
          celdas: {},
        };
        puntos.set(fila.periodo, punto);
      }
      punto.celdas[territorio.clave] = fila;
      punto.preliminar ||= fila.es_preliminar;
    }
  }
  return [...puntos.values()].sort(
    (a, b) => a.fecha_corte.localeCompare(b.fecha_corte) || a.periodo.localeCompare(b.periodo),
  );
}

/**
 * Trazos de la minigráfica de un territorio: pares [posición, valor] de periodos seguidos con
 * dato. Un periodo sin dato o un quiebre de serie cortan el trazo.
 */
export function trazos(puntos: Punto[], clave: ClaveTerritorio): [number, number][][] {
  const salida: [number, number][][] = [];
  let actual: [number, number][] = [];
  puntos.forEach((p, i) => {
    const valor = p.celdas[clave]?.valor;
    const cruzaQuiebre = i > 0 && p.despuesDelQuiebre !== puntos[i - 1].despuesDelQuiebre;
    if ((valor == null || cruzaQuiebre) && actual.length) {
      salida.push(actual);
      actual = [];
    }
    if (valor != null) actual.push([i, valor]);
  });
  if (actual.length) salida.push(actual);
  return salida;
}

export type PuntoDeGrafica = { etiqueta: string } & Record<string, number | string | null>;

/**
 * Datos para la gráfica de líneas. Los periodos anteriores a un quiebre de serie usan otra
 * clave (`medellin_antes`), de modo que la línea no pueda cruzar el quiebre.
 */
export function datosDeLineas(puntos: Punto[], etiqueta: (periodo: string) => string): PuntoDeGrafica[] {
  const hayQuiebre = puntos.some((p) => p.despuesDelQuiebre);
  return puntos.map((p) => {
    const dato: PuntoDeGrafica = { etiqueta: etiqueta(p.periodo) };
    for (const { clave } of TERRITORIOS) {
      const valor = p.celdas[clave]?.valor ?? null;
      const antes = hayQuiebre && !p.despuesDelQuiebre;
      dato[clave] = antes ? null : valor;
      if (hayQuiebre) dato[`${clave}_antes`] = antes ? valor : null;
    }
    return dato;
  });
}
