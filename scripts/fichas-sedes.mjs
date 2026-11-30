/**
 * Arma una ficha por sede para el buscador de IPS a partir de lo que publicó el ETL.
 * Así la página descarga solo la sede elegida y no los 23 archivos de indicadores.
 */

/** Convierte el JSON compacto del ETL en objetos. */
export function expandir({ comunes, columnas, filas }) {
  return filas.map((fila) => {
    const objeto = { ...comunes };
    columnas.forEach((nombre, i) => {
      objeto[nombre] = fila[i];
    });
    return objeto;
  });
}

/**
 * @param {object[]} sedes        filas del directorio
 * @param {object[]} capacidad    filas de capacidad por sede
 * @param {object[]} indicadores  filas de detalle por institución
 * @returns {Map<string, {indicadores: object, capacidad: object[]}>}
 */
export function armarFichas(sedes, capacidad, indicadores) {
  const fichas = new Map(sedes.map((s) => [s.codigo_habilitacion, { indicadores: {}, capacidad: [] }]));
  for (const fila of indicadores) {
    const ficha = fichas.get(fila.ips_codigo_habilitacion);
    if (!ficha) continue; // sede que ya no está en el REPS vigente
    (ficha.indicadores[fila.indicador_id] ??= []).push({
      periodo: fila.periodo,
      fecha_corte: fila.fecha_corte,
      valor: fila.valor,
      numerador: fila.numerador,
      denominador: fila.denominador,
      suprimido: fila.suprimido,
      excluido: (fila.n_excluidos ?? 0) > 0,
    });
  }
  for (const ficha of fichas.values()) {
    for (const puntos of Object.values(ficha.indicadores)) {
      puntos.sort((a, b) => a.fecha_corte.localeCompare(b.fecha_corte));
    }
  }
  for (const { codigo_habilitacion: codigo, grupo, descripcion, cantidad, fecha_corte } of capacidad) {
    fichas.get(codigo)?.capacidad.push({ grupo, descripcion, cantidad, fecha_corte });
  }
  return fichas;
}
