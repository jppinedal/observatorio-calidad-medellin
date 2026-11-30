import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { aplanar } from "./corregir-export.mjs";

const carpetas = [];
afterEach(() => carpetas.splice(0).forEach((c) => rmSync(c, { recursive: true, force: true })));

function preparar(archivos) {
  const base = mkdtempSync(path.join(tmpdir(), "export-"));
  carpetas.push(base);
  for (const [relativa, contenido] of Object.entries(archivos)) {
    const destino = path.join(base, relativa);
    mkdirSync(path.dirname(destino), { recursive: true });
    writeFileSync(destino, contenido);
  }
  return base;
}

describe("corregir-export", () => {
  it("une con puntos los archivos de las subcarpetas __next", () => {
    const base = preparar({
      "mortalidad/__next.mortalidad/__PAGE__.txt": "pagina",
      "a/__next.a/b/__PAGE__.txt": "anidada",
      "mortalidad/__next._tree.txt": "arbol",
    });
    expect(aplanar(base)).toBe(2);
    expect(readFileSync(path.join(base, "mortalidad", "__next.mortalidad.__PAGE__.txt"), "utf-8")).toBe("pagina");
    expect(readFileSync(path.join(base, "a", "__next.a.b.__PAGE__.txt"), "utf-8")).toBe("anidada");
    expect(existsSync(path.join(base, "mortalidad", "__next.mortalidad"))).toBe(false);
    expect(existsSync(path.join(base, "mortalidad", "__next._tree.txt"))).toBe(true);
  });

  it("no cambia una salida que ya está bien", () => {
    const base = preparar({ "x/__next.x.__PAGE__.txt": "bien" });
    expect(aplanar(base)).toBe(0);
    expect(existsSync(path.join(base, "x", "__next.x.__PAGE__.txt"))).toBe(true);
  });
});
