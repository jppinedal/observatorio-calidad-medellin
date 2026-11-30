/**
 * Formato en español de Colombia. No usa Intl a propósito: así el texto que se genera al
 * compilar es idéntico al del navegador.
 */

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function numero(valor: number, decimales = 0): string {
  const [entero, decimal] = Math.abs(valor).toFixed(decimales).split(".");
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const signo = valor < 0 && Number(valor.toFixed(decimales)) !== 0 ? "-" : "";
  return signo + miles + (decimal ? `,${decimal}` : "");
}

const UNIDADES_DE_CONTEO = [
  "defunciones", "reclamos", "registros", "afiliados", "habitantes", "prestadores",
  "sedes", "unidades", "camas", "ambulancias", "meses",
];

export function decimalesDe(unidad: string, valor: number): number {
  if (UNIDADES_DE_CONTEO.includes(unidad)) return 0;
  const magnitud = Math.abs(valor);
  if (magnitud > 0 && magnitud < 0.1) return 3;
  if (unidad.startsWith("por 1.000") || magnitud < 10) return 2;
  return 1;
}

export function valorFormateado(valor: number, unidad: string): string {
  const texto = numero(valor, decimalesDe(unidad, valor));
  return unidad === "%" ? `${texto} %` : texto;
}

/** Marcas de un eje: los decimales justos, sin ceros de relleno. */
export function marcaDeEje(valor: number): string {
  const texto = numero(valor, 3);
  return texto.replace(/,?0+$/, "");
}

/**
 * Cuántas figuras dibujar cuando cada una representa `porFigura`: las completas y la parte
 * de la última. Solo sirve para dibujar; la cifra exacta va al lado.
 */
export function figuras(cantidad: number, porFigura: number): { completas: number; resto: number } {
  const total = Math.max(0, cantidad) / porFigura;
  return { completas: Math.floor(total), resto: total - Math.floor(total) };
}

/**
 * Cuánto vale cada figura para que la mayor cantidad quepa en `limite` figuras: 1, 2 o 5 por
 * una potencia de diez, nunca menos de una milésima. Es la escala del dibujo.
 */
export function pasoDeFigura(maximo: number, limite = 30): number {
  for (let potencia = -3; potencia < 12; potencia++) {
    for (const base of [1, 2, 5]) {
      const paso = Number((base * 10 ** potencia).toPrecision(1));
      if (maximo / paso <= limite) return paso;
    }
  }
  return maximo / limite;
}

/** Un porcentaje como «cuántos de cada 100», para dibujarlo; la cifra exacta va al lado. */
export function deCada100(porcentaje: number): number {
  return Math.min(100, Math.max(0, Math.round(porcentaje)));
}

/** La unidad que acompaña al número (el signo % ya va pegado al valor). */
export function unidadVisible(unidad: string): string {
  return unidad === "%" ? "" : unidad;
}

/** Pasa a minúsculas los textos que la fuente publica enteros en mayúsculas. */
export function oracion(texto: string): string {
  if (texto !== texto.toUpperCase()) return texto;
  const minusculas = texto.toLowerCase();
  return minusculas.charAt(0).toUpperCase() + minusculas.slice(1);
}

export function fecha(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split("-").map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

export function periodo(codigo: string): string {
  let m = /^(\d{4})-(\d{2})$/.exec(codigo);
  if (m) return `${MESES[Number(m[2]) - 1]} ${m[1]}`;
  m = /^(\d{4})-S([12])$/.exec(codigo);
  if (m) return `${m[2] === "1" ? "1.er" : "2.º"} sem. ${m[1]}`;
  m = /^(\d{4})-(\d{4})$/.exec(codigo);
  if (m) return `${m[1]}–${m[2]}`;
  return codigo;
}
