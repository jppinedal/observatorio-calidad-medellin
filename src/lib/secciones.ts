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

export const KPIS: { indicador: string; ruta: string }[] = [
  { indicador: "res256_p214_reingreso_15d", ruta: "/seguridad/" },
  { indicador: "res256_p206_caidas_hospitalizacion", ruta: "/seguridad/" },
  { indicador: "res256_p310_triage2", ruta: "/urgencias/" },
  { indicador: "res256_p31_cita_medicina_general", ruta: "/seguridad/" },
  { indicador: "res256_p314_satisfaccion", ruta: "/experiencia/" },
  { indicador: "res256_p315_recomendaria", ruta: "/experiencia/" },
  { indicador: "reclamos_tasa_oficial", ruta: "/experiencia/" },
  { indicador: "res256_d13_mortalidad_infantil", ruta: "/mortalidad/" },
  { indicador: "mortalidad_general_tasa", ruta: "/mortalidad/" },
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
