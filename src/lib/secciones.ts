/** Qué indicadores muestra cada página. Una prueba verifica que existan en el catálogo. */

export const PAGINAS = [
  { ruta: "/", titulo: "Inicio" },
  { ruta: "/seguridad/", titulo: "Seguridad y efectividad" },
  { ruta: "/mortalidad/", titulo: "Mortalidad" },
  { ruta: "/urgencias/", titulo: "Urgencias y traslados" },
  { ruta: "/experiencia/", titulo: "Experiencia del usuario" },
  { ruta: "/buscador/", titulo: "Buscador de IPS" },
  { ruta: "/metodologia/", titulo: "Metodología y fuentes" },
] as const;

export interface Kpi {
  indicador: string;
  ruta: string;
  /** Color del mosaico en el inicio. Pocos bloques de color: son datos de salud. */
  tono: "papel" | "tinta" | "carmin" | "ambar" | "grafito";
  /** Columnas que ocupa en la rejilla de seis. */
  ancho: string;
  cien?: boolean;
  chispa?: boolean;
}

export const KPIS: Kpi[] = [
  { indicador: "res256_p214_reingreso_15d", ruta: "/seguridad/", tono: "tinta", ancho: "lg:col-span-3", chispa: true },
  { indicador: "res256_p310_triage2", ruta: "/urgencias/", tono: "carmin", ancho: "lg:col-span-3", chispa: true },
  { indicador: "res256_p314_satisfaccion", ruta: "/experiencia/", tono: "papel", ancho: "lg:col-span-2", cien: true },
  { indicador: "res256_p315_recomendaria", ruta: "/experiencia/", tono: "papel", ancho: "lg:col-span-2", cien: true },
  { indicador: "res256_p31_cita_medicina_general", ruta: "/seguridad/", tono: "ambar", ancho: "lg:col-span-2", chispa: true },
  { indicador: "res256_p206_caidas_hospitalizacion", ruta: "/seguridad/", tono: "papel", ancho: "lg:col-span-2", chispa: true },
  { indicador: "reclamos_tasa_oficial", ruta: "/experiencia/", tono: "grafito", ancho: "lg:col-span-2" },
  { indicador: "res256_d13_mortalidad_infantil", ruta: "/mortalidad/", tono: "papel", ancho: "lg:col-span-2", chispa: true },
  { indicador: "mortalidad_general_tasa", ruta: "/mortalidad/", tono: "tinta", ancho: "sm:col-span-2 lg:col-span-6" },
];

export const GRUPOS_SEGURIDAD: { titulo: string; indicadores: string[] }[] = [
  {
    titulo: "Reingresos",
    indicadores: [
      "res256_p214_reingreso_15d",
      "res256_p213_reingreso_urgencias_72h",
      "res256_p17_reingreso_ira",
    ],
  },
  {
    titulo: "Caídas y eventos adversos",
    indicadores: [
      "res256_p206_caidas_hospitalizacion",
      "res256_p207_caidas_urgencias",
      "res256_p208_caidas_consulta_externa",
      "res256_p209_caidas_apoyo_diagnostico",
      "res256_p210_eventos_medicamentos_hospitalizacion",
      "res256_p211_eventos_medicamentos_urgencias",
      "res256_p212_ulceras_presion",
    ],
  },
  {
    titulo: "Cirugía y partos",
    indicadores: ["res256_p215_cancelacion_cirugia", "res256_p13_cesarea"],
  },
  { titulo: "Urgencias", indicadores: ["res256_p310_triage2"] },
  {
    titulo: "Oportunidad de citas",
    indicadores: [
      "res256_p31_cita_medicina_general",
      "res256_p32_cita_odontologia",
      "res256_p33_cita_medicina_interna",
      "res256_p34_cita_pediatria",
      "res256_p35_cita_ginecologia",
      "res256_p36_cita_obstetricia",
      "res256_p37_cita_cirugia_general",
    ],
  },
];

export const INDICADORES_SEDE: string[] = [
  ...GRUPOS_SEGURIDAD.flatMap((g) => g.indicadores),
  "res256_p14_mortalidad_perinatal",
  "res256_p314_satisfaccion",
  "res256_p315_recomendaria",
];
