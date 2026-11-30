import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { buscarSedes, enlaceDeMapa } from "./busqueda";
import { expandir } from "./compacto";
import {
  deCada100,
  fecha,
  figuras,
  marcaDeEje,
  numero,
  oracion,
  pasoDeFigura,
  periodo,
  valorFormateado,
} from "./formato";
import { fotoOpcional } from "./foto";
import { claseDe, cortes } from "./mapa";
import { escenasDe, INDICADOR_DE_CAUSAS } from "./portada";
import { GRUPOS_SEGURIDAD, INDICADORES_SEDE, KPIS } from "./secciones";
import { semaforo } from "./semaforo";
import {
  comparacionReciente,
  datosDeLineas,
  extremos,
  reportesExcluidos,
  serieComparada,
  trazos,
  ultima,
  ultimoAcumulado,
} from "./series";
import type { Catalogo, Fila, Sede } from "./tipos";
import { trazarMapa } from "./trazado";

function fila(extra: Partial<Fila>): Fila {
  return {
    indicador_id: "x", dimension: "d", fuente: "f", territorio_cod: "05001", territorio: "Medellín",
    ips_codigo_habilitacion: null, ips_nombre: null, eps: null, periodo: "2026-03", valor: 1,
    numerador: 1, denominador: 100, unidad: "%", fecha_corte: "2026-03-31", es_preliminar: false,
    url_fuente: "u", eps_codigo: null, categoria: null, n_reportantes: null, n_excluidos: null,
    suprimido: false,
    ...extra,
  };
}

describe("formato", () => {
  it("usa coma decimal y punto de miles", () => {
    expect(numero(1234567.891, 2)).toBe("1.234.567,89");
    expect(numero(-0.0001, 2)).toBe("0,00");
    expect(valorFormateado(94.4425, "%")).toBe("94,4 %");
    expect(valorFormateado(0.0278, "por 1.000 personas atendidas")).toBe("0,028");
    expect(valorFormateado(17003, "defunciones")).toBe("17.003");
  });

  it("convierte un porcentaje en «de cada 100» sin salirse del rango", () => {
    expect([94.4425, 96.5, 0.2, 100.4, -1].map(deCada100)).toEqual([94, 97, 0, 100, 0]);
  });

  it("reparte una cantidad en figuras completas y la parte de la última", () => {
    expect(figuras(4901, 100).completas).toBe(49);
    expect(figuras(4901, 100).resto).toBeCloseTo(0.01);
    expect(figuras(72, 100)).toEqual({ completas: 0, resto: 0.72 });
    expect(figuras(-5, 100)).toEqual({ completas: 0, resto: 0 });
  });

  it("elige cuánto vale cada figura para que la mayor quepa", () => {
    expect([8.13, 25.3, 30, 31, 0.72, 0.026, 0.012, 0].map((n) => pasoDeFigura(n))).toEqual([
      0.5, 1, 1, 2, 0.05, 0.001, 0.001, 0.001,
    ]);
  });

  it("escribe las marcas de los ejes sin ceros de relleno", () => {
    expect([0, 7, 28, 0.35, 1000, 100].map(marcaDeEje)).toEqual(["0", "7", "28", "0,35", "1.000", "100"]);
  });

  it("escribe fechas y periodos legibles", () => {
    expect(fecha("2026-09-30")).toBe("30 sep 2026");
    expect(periodo("2026-09")).toBe("sep 2026");
    expect(periodo("2026-S1")).toBe("1.er sem. 2026");
    expect(periodo("2023-2025")).toBe("2023–2025");
    expect(periodo("2025")).toBe("2025");
  });

  it("solo pasa a minúsculas los textos enteros en mayúsculas", () => {
    expect(oracion("NEGACIÓN Y/O DEMORA")).toBe("Negación y/o demora");
    expect(oracion("Accidente de tránsito")).toBe("Accidente de tránsito");
  });
});

describe("búsqueda de sedes", () => {
  const sede = (extra: Partial<Sede>): Sede => ({
    codigo_habilitacion: "050010000001", codigo_prestador: "0500100000", nombre_prestador: "Clínica Ejemplo S.A.",
    nombre_sede: "Clínica Ejemplo Centro", clase: "IPS", naturaleza_juridica: "Privada", es_ese: false,
    direccion: "CL 1 # 2-3", fecha_corte: "2026-03-12", ...extra,
  });
  const sedes = [
    sede({}),
    sede({ codigo_habilitacion: "050010000002", nombre_sede: "Ambulancias Norte", clase: "Transporte especial de pacientes" }),
    sede({ codigo_habilitacion: "050010000003", nombre_sede: "Hospital Ñandú", naturaleza_juridica: "Pública", nombre_prestador: "E.S.E.", direccion: null }),
  ];
  const sin = { texto: "", clase: "", naturaleza: "" };

  it("ignora tildes y mayúsculas y exige todas las palabras", () => {
    expect(buscarSedes(sedes, { ...sin, texto: "CLINICA centro" }).map((s) => s.codigo_habilitacion)).toEqual(["050010000001"]);
    expect(buscarSedes(sedes, { ...sin, texto: "nandu" })).toHaveLength(1);
    expect(buscarSedes(sedes, { ...sin, texto: "clinica norte inexistente" })).toHaveLength(0);
  });

  it("filtra por tipo y naturaleza y ordena por nombre", () => {
    expect(buscarSedes(sedes, sin).map((s) => s.nombre_sede)).toEqual(["Ambulancias Norte", "Clínica Ejemplo Centro", "Hospital Ñandú"]);
    expect(buscarSedes(sedes, { ...sin, clase: "IPS", naturaleza: "Pública" })).toHaveLength(1);
  });
});

describe("series", () => {
  const filas = [
    fila({ periodo: "2024-12", fecha_corte: "2024-12-31", valor: 3 }),
    fila({ periodo: "2025-03", fecha_corte: "2025-03-31", valor: 1 }),
    fila({ periodo: "2025-03", fecha_corte: "2025-03-31", valor: 2, territorio_cod: "00" }),
    fila({ periodo: "2025-06", fecha_corte: "2025-06-30", valor: 9, territorio_cod: "00" }),
    fila({ periodo: "2025-06", fecha_corte: "2025-06-30", valor: 7, categoria: "desglose" }),
    fila({ periodo: "2025-06", fecha_corte: "2025-06-30", valor: 7, ips_codigo_habilitacion: "050010000001" }),
  ];

  it("toma la cifra total más reciente, sin desgloses ni instituciones", () => {
    expect(ultima(filas, "x", "05001")?.periodo).toBe("2025-03");
  });

  it("compara siempre el mismo periodo", () => {
    const c = comparacionReciente(filas, "x");
    expect(c?.periodo).toBe("2025-03");
    expect(c?.colombia?.valor).toBe(2);
    expect(c?.antioquia).toBeUndefined();
  });

  it("no deja que una línea cruce un quiebre de serie", () => {
    const datos = datosDeLineas(serieComparada(filas, "x", "2025-01"), (p) => p);
    expect(datos.map((d) => [d.medellin_antes, d.medellin])).toEqual([[3, null], [null, 1], [null, null]]);
  });

  it("corta la minigráfica en los huecos y en el quiebre de serie", () => {
    const serie = [
      fila({ periodo: "2024-03", fecha_corte: "2024-03-31", valor: 1 }),
      fila({ periodo: "2024-06", fecha_corte: "2024-06-30", valor: 2 }),
      fila({ periodo: "2024-09", fecha_corte: "2024-09-30", valor: null, suprimido: true }),
      fila({ periodo: "2024-12", fecha_corte: "2024-12-31", valor: 4 }),
      fila({ periodo: "2025-03", fecha_corte: "2025-03-31", valor: 5 }),
    ];
    expect(trazos(serieComparada(serie, "x", "2025-01"), "medellin")).toEqual([
      [[0, 1], [1, 2]],
      [[3, 4]],
      [[4, 5]],
    ]);
    expect(trazos(serieComparada(serie, "x"), "colombia")).toEqual([]);
  });

  it("toma el acumulado de varios años más reciente", () => {
    const mezcla = [
      fila({ periodo: "2025" }),
      fila({ periodo: "2023-2025" }),
      fila({ periodo: "2024-2026", valor: 9 }),
      fila({ periodo: "2024-2026", territorio_cod: "05" }),
    ];
    expect(ultimoAcumulado(mezcla).map((f) => f.periodo)).toEqual(["2024-2026", "2024-2026"]);
    expect(ultimoAcumulado([fila({ periodo: "2025" })])).toEqual([]);
    expect(extremos(mezcla)).toEqual(["2023-2025", "2025"]);
    expect(extremos([])).toBeUndefined();
  });

  it("dice dónde se excluyeron reportes", () => {
    const celdas = {
      medellin: fila({ n_excluidos: 6 }),
      antioquia: fila({ n_excluidos: 0 }),
      colombia: fila({ n_excluidos: 40 }),
    };
    expect(reportesExcluidos(celdas)).toEqual([
      { nombre: "Medellín", reportes: 6 },
      { nombre: "Colombia", reportes: 40 },
    ]);
    expect(reportesExcluidos({ medellin: fila({}) })).toEqual([]);
  });

  it("sin quiebre usa una sola clave", () => {
    const datos = datosDeLineas(serieComparada(filas, "x"), (p) => p);
    expect(datos[0]).not.toHaveProperty("medellin_antes");
    expect(datos[0].medellin).toBe(3);
  });
});

describe("semáforo", () => {
  const nacional = fila({ territorio_cod: "00", valor: 100 });

  it("respeta el sentido del indicador y la tolerancia", () => {
    expect(semaforo(fila({ valor: 104 }), nacional, "menor_es_mejor")).toBe("similar");
    expect(semaforo(fila({ valor: 120 }), nacional, "menor_es_mejor")).toBe("peor");
    expect(semaforo(fila({ valor: 120 }), nacional, "mayor_es_mejor")).toBe("mejor");
    expect(semaforo(fila({ valor: 80 }), nacional, "mayor_es_mejor")).toBe("peor");
  });

  it("no juzga indicadores neutros, celdas ocultas ni periodos distintos", () => {
    expect(semaforo(fila({ valor: 500 }), nacional, "neutro")).toBe("sin_juicio");
    expect(semaforo(fila({ valor: null, suprimido: true }), nacional, "menor_es_mejor")).toBe("sin_dato");
    expect(semaforo(fila({ periodo: "2025-12" }), nacional, "menor_es_mejor")).toBe("sin_dato");
    expect(semaforo(fila({ valor: 1 }), undefined, "menor_es_mejor")).toBe("sin_dato");
  });
});

describe("mapa", () => {
  it("reparte por cuantiles sin clases repetidas", () => {
    const limites = cortes([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(limites).toEqual([2, 4, 6, 8, 10]);
    expect(claseDe(1, limites)).toBe(0);
    expect(claseDe(10, limites)).toBe(4);
    expect(cortes([5, 5, 5])).toEqual([5]);
    expect(cortes([])).toEqual([]);
  });
});

describe("cifras de la portada", () => {
  const causa = (extra: Partial<Fila>) =>
    fila({ indicador_id: INDICADOR_DE_CAUSAS, categoria: "Enfermedades del sistema circulatorio", ...extra });

  it("toma el último año definitivo de muertes y omite lo que no tiene dato", () => {
    const escenas = escenasDe([
      causa({ periodo: "2025", fecha_corte: "2025-12-31", valor: 40 }),
      causa({ periodo: "2026", fecha_corte: "2026-07-31", valor: 20, es_preliminar: true }),
      fila({ indicador_id: "res256_p314_satisfaccion", valor: 90 }),
    ]);
    expect(escenas.map((e) => [e.clave, e.ruta, e.fila.valor])).toEqual([
      ["mortalidad", "/mortalidad/", 40],
      ["experiencia", "/experiencia/", 90],
    ]);
    expect(escenasDe([])).toEqual([]);
  });
});

describe("dibujo del mapa", () => {
  const cuadro = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];

  it("centra las figuras en el lienzo con el norte arriba", () => {
    const mapa = { features: [{ geometry: { type: "Polygon", coordinates: [cuadro] } }] };
    const [trazo] = trazarMapa(mapa, 200, 100);
    expect(trazo.startsWith("M50 100L150 100L150 0L50 0")).toBe(true);
    expect(trazo.endsWith("Z")).toBe(true);
  });

  it("une las partes de una figura múltiple y tolera un mapa vacío", () => {
    const mapa = { features: [{ geometry: { type: "MultiPolygon", coordinates: [[cuadro], [cuadro]] } }] };
    expect(trazarMapa(mapa, 100, 100)[0].match(/M/g)).toHaveLength(2);
    expect(trazarMapa({ features: [] }, 100, 100)).toEqual([]);
  });

  it("el enlace externo solo lleva la dirección y la ciudad", () => {
    const enlace = new URL(enlaceDeMapa("CL 1 # 2-3 & CR 4"));
    expect(enlace.hostname).toBe("www.google.com");
    expect([...enlace.searchParams.keys()]).toEqual(["api", "query"]);
    expect(enlace.searchParams.get("query")).toBe("CL 1 # 2-3 & CR 4, Medellín, Colombia");
  });
});

describe("fotografía opcional", () => {
  it("solo se usa si existe y lleva su crédito", () => {
    const publica = mkdtempSync(path.join(tmpdir(), "foto-"));
    try {
      expect(fotoOpcional("urgencias", publica)).toBeUndefined();
      mkdirSync(path.join(publica, "img"));
      writeFileSync(path.join(publica, "img", "urgencias.jpg"), "");
      expect(fotoOpcional("urgencias", publica)).toEqual({ ruta: "/img/urgencias.jpg", credito: "" });
      writeFileSync(path.join(publica, "img", "urgencias.txt"), "  Autora de ejemplo  ");
      expect(fotoOpcional("urgencias", publica)?.credito).toBe("Autora de ejemplo");
    } finally {
      rmSync(publica, { recursive: true, force: true });
    }
  });
});

describe("datos publicados", () => {
  const datos = path.join(process.cwd(), "public", "data");
  const hay = existsSync(path.join(datos, "indicadores.json"));

  it.runIf(hay)("cada indicador usado por las páginas está en el catálogo y tiene datos", () => {
    const leer = (r: string) => JSON.parse(readFileSync(path.join(datos, r), "utf-8"));
    const catalogo = leer("indicadores.json") as Catalogo;
    const conDatos = new Set(Object.keys(leer("manifiesto.json").indicadores));
    const usados = [...KPIS.map((k) => k.indicador), ...GRUPOS_SEGURIDAD.flatMap((g) => g.indicadores), ...INDICADORES_SEDE];
    for (const id of usados) {
      expect(catalogo.indicadores.some((i) => i.id === id), id).toBe(true);
      expect(conDatos.has(id), id).toBe(true);
    }
  });

  it.runIf(hay)("no juzga como mejor o peor las tasas de mortalidad sin ajuste por edad", () => {
    const catalogo = JSON.parse(readFileSync(path.join(datos, "indicadores.json"), "utf-8")) as Catalogo;
    for (const id of ["mortalidad_general_tasa", "mortalidad_gran_causa_tasa", "mortalidad_general_comuna"]) {
      expect(catalogo.indicadores.find((i) => i.id === id)?.sentido, id).toBe("neutro");
    }
  });

  it.runIf(hay)("el JSON compacto se expande con todas las columnas", () => {
    const compacto = JSON.parse(readFileSync(path.join(datos, "series", "mortalidad.json"), "utf-8"));
    const [primera] = expandir<Fila>(compacto);
    expect(Object.keys(primera).sort()).toEqual(Object.keys(fila({})).sort());
  });
});
