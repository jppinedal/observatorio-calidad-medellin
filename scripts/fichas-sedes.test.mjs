import { describe, expect, it } from "vitest";

import { armarFichas, expandir } from "./fichas-sedes.mjs";

describe("fichas por sede", () => {
  const sedes = [{ codigo_habilitacion: "050010000101" }, { codigo_habilitacion: "050010000201" }];
  const indicadores = [
    { ips_codigo_habilitacion: "050010000101", indicador_id: "a", periodo: "2026-03", fecha_corte: "2026-03-31", valor: 2, numerador: 2, denominador: 100, suprimido: false },
    { ips_codigo_habilitacion: "050010000101", indicador_id: "a", periodo: "2025-12", fecha_corte: "2025-12-31", valor: null, numerador: null, denominador: 50, suprimido: true },
    { ips_codigo_habilitacion: "050019999999", indicador_id: "a", periodo: "2026-03", fecha_corte: "2026-03-31", valor: 1, numerador: 1, denominador: 10, suprimido: false },
  ];
  const capacidad = [{ codigo_habilitacion: "050010000101", grupo: "CAMAS", descripcion: "Adultos", cantidad: 3, fecha_corte: "2022-11-05" }];

  it("ordena por fecha, conserva lo oculto e ignora sedes fuera del directorio", () => {
    const fichas = armarFichas(sedes, capacidad, indicadores);
    expect([...fichas.keys()]).toEqual(["050010000101", "050010000201"]);
    const ficha = fichas.get("050010000101");
    expect(ficha.indicadores.a.map((p) => [p.periodo, p.suprimido])).toEqual([["2025-12", true], ["2026-03", false]]);
    expect(ficha.capacidad).toHaveLength(1);
    expect(fichas.get("050010000201")).toEqual({ indicadores: {}, capacidad: [] });
  });

  it("marca los reportes excluidos por inconsistentes", () => {
    const excluido = { ...indicadores[0], valor: null, numerador: null, denominador: null, n_excluidos: 1 };
    const incluido = { ...indicadores[0], periodo: "2026-06", fecha_corte: "2026-06-30", n_excluidos: 0 };
    const puntos = armarFichas(sedes, [], [excluido, incluido]).get("050010000101").indicadores.a;
    expect(puntos.map((p) => p.excluido)).toEqual([true, false]);
  });

  it("expande el JSON compacto", () => {
    expect(expandir({ comunes: { z: 1 }, columnas: ["a"], filas: [[2], [3]] })).toEqual([{ z: 1, a: 2 }, { z: 1, a: 3 }]);
  });
});
