/** Lectura de public/data al compilar. Solo para componentes de servidor. */

import { readFileSync } from "node:fs";
import path from "node:path";

import { expandir } from "./compacto";
import type { Catalogo, Compacto, EstadoFuente, Ficha, Fila, NoDisponible } from "./tipos";

const BASE = path.join(process.cwd(), "public", "data");
const memoria = new Map<string, unknown>();

function leer<T>(relativa: string): T {
  let contenido = memoria.get(relativa) as T | undefined;
  if (contenido === undefined) {
    contenido = JSON.parse(readFileSync(path.join(BASE, relativa), "utf-8")) as T;
    memoria.set(relativa, contenido);
  }
  return contenido;
}

export type Dimension =
  | "seguridad_efectividad"
  | "mortalidad"
  | "urgencias_traslados"
  | "percepcion_experiencia"
  | "oferta"
  | "contexto";

/** La serie tal como se publica (compacta), para enviarla entera al navegador. */
export function compactoDeDimension(dimension: Dimension): Compacto {
  return leer<Compacto>(`series/${dimension}.json`);
}

export function filasDeDimension(...dimensiones: Dimension[]): Fila[] {
  return dimensiones.flatMap((d) => expandir<Fila>(compactoDeDimension(d)));
}

/** Solo las filas de los indicadores pedidos, para enviar al navegador lo justo. */
export function filasDeIndicadores(indicadores: string[], ...dimensiones: Dimension[]): Fila[] {
  const pedidos = new Set(indicadores);
  return filasDeDimension(...dimensiones).filter((f) => pedidos.has(f.indicador_id));
}

export function catalogo(): Catalogo {
  return leer<Catalogo>("indicadores.json");
}

export function ficha(id: string): Ficha {
  const encontrada = catalogo().indicadores.find((i) => i.id === id);
  if (!encontrada) throw new Error(`El indicador ${id} no está en el catálogo`);
  return encontrada;
}

export function fichas(ids: string[]): Record<string, Ficha> {
  return Object.fromEntries(ids.map((id) => [id, ficha(id)]));
}

export function noDisponible(id: string): NoDisponible {
  const encontrado = catalogo().no_disponibles.find((n) => n.id === id);
  if (!encontrado) throw new Error(`«${id}» no está en la lista de no disponibles`);
  return encontrado;
}

export function estadoFuentes(): Record<string, EstadoFuente> {
  return leer<{ fuentes: Record<string, EstadoFuente> }>("estado.json").fuentes;
}

export interface Manifiesto {
  indicadores: Record<string, { fecha_corte_max: string; filas: number }>;
  fecha_corte_afiliados_para_tasas: string;
  archivos: Record<string, number>;
}

export function manifiesto(): Manifiesto {
  return leer<Manifiesto>("manifiesto.json");
}

export interface Comunas {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: { territorio_cod: string; nombre: string };
    geometry: GeoJSON.Geometry;
  }[];
}

export function comunas(): Comunas {
  return leer<Comunas>("geo/comunas.geojson");
}

export interface Diccionario {
  tablas: Record<
    string,
    { titulo: string; descripcion: string; columnas: { columna: string; tipo: string; descripcion: string }[] }
  >;
  reglas: string[];
}

export function diccionario(): Diccionario {
  return leer<Diccionario>("diccionario.json");
}
