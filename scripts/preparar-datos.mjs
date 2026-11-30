/** Se ejecuta antes de `next dev` y `next build`: genera public/fichas/<sede>.json. */

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { armarFichas, expandir } from "./fichas-sedes.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const datos = path.join(raiz, "public", "data");
const destino = path.join(raiz, "public", "fichas");

const leer = (relativa) => expandir(JSON.parse(readFileSync(path.join(datos, relativa), "utf-8")));

const sedes = leer("directorio/ips.json");
const capacidad = leer("directorio/capacidad_sedes.json");
const indicadores = readdirSync(path.join(datos, "ips"))
  .filter((nombre) => nombre.endsWith(".json"))
  .flatMap((nombre) => leer(`ips/${nombre}`));

const fichas = armarFichas(sedes, capacidad, indicadores);
rmSync(destino, { recursive: true, force: true }); // carpeta generada por este mismo script
mkdirSync(destino, { recursive: true });
for (const [codigo, ficha] of fichas) {
  if (!/^\d{12}$/.test(codigo)) throw new Error(`Código de sede inesperado: ${codigo}`);
  writeFileSync(path.join(destino, `${codigo}.json`), JSON.stringify(ficha));
}
console.log(`Fichas de ${fichas.size} sedes en public/fichas`);
