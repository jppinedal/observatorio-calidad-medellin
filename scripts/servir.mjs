/**
 * Sirve la carpeta out/ en local para revisar el sitio compilado. No se usa en producción.
 * Envía las cabeceras de vercel.json (iguales a las de Azure) para probar con ellas.
 * Con --axe publica además /__axe.js para las pruebas de accesibilidad.
 */

import { createReadStream, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const salida = path.join(raiz, "out");
const axe = process.argv.includes("--axe");
const puerto = Number(process.env.PORT) || 4317;
const reglas = JSON.parse(readFileSync(path.join(raiz, "vercel.json"), "utf-8")).headers;

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".zip": "application/zip",
};

/** Archivo dentro de out/ que corresponde a la ruta pedida, o null. */
function archivoDe(ruta) {
  const pedido = path.join(salida, path.normalize(ruta));
  if (pedido !== salida && !pedido.startsWith(salida + path.sep)) return null;
  for (const candidato of [pedido, path.join(pedido, "index.html")]) {
    try {
      if (statSync(candidato).isFile()) return candidato;
    } catch {
      // no existe: se prueba el siguiente
    }
  }
  return null;
}

createServer((peticion, respuesta) => {
  let ruta;
  try {
    ruta = decodeURIComponent(new URL(peticion.url, "http://localhost").pathname);
  } catch {
    respuesta.writeHead(400).end();
    return;
  }
  let archivo =
    axe && ruta === "/__axe.js" ? path.join(raiz, "node_modules", "axe-core", "axe.min.js") : archivoDe(ruta);
  const estado = archivo ? 200 : 404;
  archivo ??= path.join(salida, "404.html");
  for (const regla of reglas) {
    if (!new RegExp(`^${regla.source}$`).test(ruta)) continue;
    for (const { key, value } of regla.headers) respuesta.setHeader(key, value);
  }
  respuesta.writeHead(estado, { "Content-Type": TIPOS[path.extname(archivo)] ?? "application/octet-stream" });
  createReadStream(archivo)
    .on("error", () => respuesta.end())
    .pipe(respuesta);
}).listen(puerto, "127.0.0.1", () => console.log(`Sitio en http://localhost:${puerto}`));
