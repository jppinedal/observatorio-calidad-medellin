/** Coherencia entre la configuración de los dos despliegues y los flujos de GitHub. */

import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { describe, expect, it } from "vitest";

const leer = (relativa) => readFileSync(new URL(`../${relativa}`, import.meta.url), "utf-8");
const vercel = JSON.parse(leer("vercel.json"));
const azure = JSON.parse(leer("staticwebapp.config.json"));
const flujo = (nombre) => load(leer(`.github/workflows/${nombre}.yml`));

const cabecerasDeVercel = (source) =>
  Object.fromEntries(vercel.headers.find((r) => r.source === source).headers.map((c) => [c.key, c.value]));

describe("configuración del despliegue", () => {
  it("envía las mismas cabeceras en Vercel y en Azure", () => {
    expect(cabecerasDeVercel("/(.*)")).toEqual(azure.globalHeaders);
    for (const regla of azure.routes) {
      expect(cabecerasDeVercel(regla.route.replace(/\*$/, "(.*)")), regla.route).toEqual(regla.headers);
    }
    expect(vercel.headers).toHaveLength(azure.routes.length + 1);
  });

  it("no permite cargar nada de otros sitios", () => {
    const politica = azure.globalHeaders["Content-Security-Policy"];
    expect(politica).toContain("default-src 'self'");
    expect(politica).not.toMatch(/https?:|\*|unsafe-eval/);
  });

  it("publica la carpeta que genera la compilación", () => {
    expect(vercel.outputDirectory).toBe("out");
    expect(vercel.buildCommand).toContain("npm run build");
    const subir = flujo("azure").jobs.desplegar.steps.find((p) => p.uses?.startsWith("Azure/"));
    expect(subir.with).toMatchObject({ app_location: "out", skip_app_build: true });
  });

  it("cabe en el límite de 20 kB del archivo de Azure", () => {
    expect(Buffer.byteLength(leer("staticwebapp.config.json"))).toBeLessThan(20_000);
  });
});

describe("flujos de GitHub", () => {
  const etl = flujo("etl");

  it("publica en Azure el commit que acaba de crear la actualización", () => {
    expect(etl.jobs.azure.uses).toBe("./.github/workflows/azure.yml");
    expect(etl.jobs.azure.with.ref).toBe("${{ needs.etl.outputs.commit }}");
    expect(etl.jobs.etl.outputs.commit).toBe("${{ steps.guardar.outputs.commit }}");
    expect(flujo("azure").on.workflow_call.inputs.ref.required).toBe(true);
  });

  it("no guarda datos sin probarlos ni compilar la web", () => {
    const pasos = etl.jobs.etl.steps;
    const posicion = (texto) => pasos.findIndex((p) => p.run?.includes(texto));
    const guardar = pasos.findIndex((p) => p.id === "guardar");
    for (const control of ["pytest -m datos", "npm test", "npm run build"]) {
      expect(posicion(control), control).toBeGreaterThanOrEqual(0);
      expect(posicion(control), control).toBeLessThan(guardar);
    }
  });

  it("solo deja escribir en el repositorio al trabajo que guarda los datos", () => {
    for (const nombre of ["ci", "azure", "etl"]) {
      const { permissions, jobs } = flujo(nombre);
      expect(permissions, nombre).toEqual({ contents: "read" });
      const escriben = Object.keys(jobs).filter((id) => jobs[id].permissions?.contents === "write");
      expect(escriben, nombre).toEqual(nombre === "etl" ? ["etl"] : []);
    }
  });

  it("fija a un commit las acciones que no son de GitHub", () => {
    for (const nombre of ["ci", "azure", "etl"]) {
      const usadas = Object.values(flujo(nombre).jobs).flatMap((j) => j.steps ?? []).flatMap((p) => p.uses ?? []);
      for (const accion of usadas.filter((u) => !u.startsWith("actions/"))) {
        expect(accion).toMatch(/@[0-9a-f]{40}$/);
      }
    }
  });
});
