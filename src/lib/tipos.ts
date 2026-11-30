/** Tipos de los archivos que publica el ETL en public/data (ver docs/diccionario-datos.md). */

export type Sentido = "mayor_es_mejor" | "menor_es_mejor" | "neutro";

/** Una fila del formato largo. */
export interface Fila {
  indicador_id: string;
  dimension: string;
  fuente: string;
  territorio_cod: string;
  territorio: string;
  ips_codigo_habilitacion: string | null;
  ips_nombre: string | null;
  eps: string | null;
  periodo: string;
  valor: number | null;
  numerador: number | null;
  denominador: number | null;
  unidad: string;
  fecha_corte: string;
  es_preliminar: boolean;
  url_fuente: string;
  eps_codigo: string | null;
  categoria: string | null;
  n_reportantes: number | null;
  /** Reportes excluidos por traer numerador mayor que el denominador; null si no aplica. */
  n_excluidos: number | null;
  suprimido: boolean;
}

/** JSON compacto: lo común a todas las filas va una sola vez. */
export interface Compacto {
  comunes: Record<string, unknown>;
  columnas: string[];
  filas: unknown[][];
}

export interface Ficha {
  id: string;
  nombre: string;
  dimension: string;
  fuente: string;
  definicion: string;
  formula: string;
  numerador: string;
  denominador: string;
  unidad: string;
  sentido: Sentido;
  ficha_oficial: boolean;
  enlace_ficha: string;
  ficha_codigo?: string | null;
  notas?: string;
  quiebre_serie?: { desde: string; nota: string };
}

export interface Fuente {
  nombre: string;
  url: string;
  licencia: string;
  cita?: string;
}

export interface NoDisponible {
  id: string;
  dimension: string;
  nombre: string;
  mensaje: string;
  alternativa: string;
  url: string;
}

export interface Catalogo {
  avisos: string[];
  fuentes: Record<string, Fuente>;
  indicadores: Ficha[];
  no_disponibles: NoDisponible[];
}

export interface EstadoFuente {
  estado: "ok" | "error";
  ultimo_intento: string;
  ultimo_exito?: string;
  mensaje: string | null;
  fecha_corte_max?: string | null;
}

export interface Sede {
  codigo_habilitacion: string;
  codigo_prestador: string;
  nombre_prestador: string;
  nombre_sede: string;
  clase: string;
  naturaleza_juridica: string | null;
  es_ese: boolean;
  direccion: string | null;
  fecha_corte: string;
}

export interface Capacidad {
  codigo_habilitacion: string;
  grupo: string;
  descripcion: string;
  cantidad: number;
  fecha_corte: string;
}

export interface PuntoSede {
  periodo: string;
  fecha_corte: string;
  valor: number | null;
  numerador: number | null;
  denominador: number | null;
  suprimido: boolean;
  /** El reporte se excluyó por inconsistente y no trae cifras. */
  excluido: boolean;
}

/** public/fichas/<código>.json, generado antes de compilar. */
export interface FichaSede {
  indicadores: Record<string, PuntoSede[]>;
  capacidad: Pick<Capacidad, "grupo" | "descripcion" | "cantidad" | "fecha_corte">[];
}
