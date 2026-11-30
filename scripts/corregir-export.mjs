/**
 * Se ejecuta después de `next build`. En Windows, Next 16 exporta los archivos de precarga
 * como `__next.ruta/__PAGE__.txt`, pero el navegador pide `__next.ruta.__PAGE__.txt`.
 * Aquí se renombran. En Linux no hay nada que mover.
 */

import { readdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Une con puntos lo que quedó en subcarpetas `__next.*`. Devuelve cuántos archivos movió. */
export function aplanar(carpeta) {
  let movidos = 0;
  for (const entrada of readdirSync(carpeta, { withFileTypes: true })) {
    if (!entrada.isDirectory()) continue;
    const ruta = path.join(carpeta, entrada.name);
    if (!entrada.name.startsWith("__next.")) {
      movidos += aplanar(ruta);
      continue;
    }
    for (const hijo of readdirSync(ruta, { withFileTypes: true, recursive: true })) {
      if (!hijo.isFile()) continue;
      const origen = path.join(hijo.parentPath, hijo.name);
      const partes = path.relative(ruta, origen).split(path.sep);
      renameSync(origen, path.join(carpeta, [entrada.name, ...partes].join(".")));
      movidos += 1;
    }
    rmSync(ruta, { recursive: true }); // ya solo quedan carpetas vacías
  }
  return movidos;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const salida = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
  console.log(`Archivos de precarga renombrados: ${aplanar(salida)}`);
}
