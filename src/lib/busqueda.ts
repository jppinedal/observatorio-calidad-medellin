/** Búsqueda de sedes en el directorio, sin distinguir mayúsculas ni tildes. */

import type { Sede } from "./tipos";

export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export interface Filtros {
  texto: string;
  clase: string;
  naturaleza: string;
}

/** Búsqueda de una dirección de Medellín en un mapa externo; solo lleva la dirección. */
export function enlaceDeMapa(direccion: string): string {
  const consulta = encodeURIComponent(`${direccion}, Medellín, Colombia`);
  return `https://www.google.com/maps/search/?api=1&query=${consulta}`;
}

/** Cada palabra buscada debe aparecer en el nombre, el código o la dirección. */
export function buscarSedes(sedes: Sede[], { texto, clase, naturaleza }: Filtros): Sede[] {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  return sedes
    .filter((s) => {
      if (clase && s.clase !== clase) return false;
      if (naturaleza && s.naturaleza_juridica !== naturaleza) return false;
      const donde = normalizar(
        `${s.nombre_sede} ${s.nombre_prestador} ${s.codigo_habilitacion} ${s.direccion ?? ""}`,
      );
      return palabras.every((p) => donde.includes(p));
    })
    .sort((a, b) => a.nombre_sede.localeCompare(b.nombre_sede, "es"));
}
