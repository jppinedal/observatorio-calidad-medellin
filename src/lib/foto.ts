/**
 * Fotografía opcional: el sitio la usa si alguien con permiso para publicarla la deja en
 * public/img. Solo para componentes de servidor.
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const EXTENSIONES = ["webp", "jpg", "png"];

export function fotoOpcional(
  nombre: string,
  publica = path.join(process.cwd(), "public"),
): { ruta: string; credito: string } | undefined {
  const extension = EXTENSIONES.find((e) => existsSync(path.join(publica, "img", `${nombre}.${e}`)));
  if (!extension) return undefined;
  const credito = path.join(publica, "img", `${nombre}.txt`);
  return {
    ruta: `/img/${nombre}.${extension}`,
    credito: existsSync(credito) ? readFileSync(credito, "utf-8").trim() : "",
  };
}
