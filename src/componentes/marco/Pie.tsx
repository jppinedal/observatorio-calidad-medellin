import Link from "next/link";

import { LINEA_DE_CREDITOS } from "@/lib/creditos";
import { fecha } from "@/lib/formato";
import { catalogo, estadoFuentes } from "@/lib/servidor";

import { Isotipo } from "./Marca";

export function Pie() {
  const citas = Object.values(catalogo().fuentes)
    .map((f) => f.cita)
    .filter((c): c is string => Boolean(c));
  const actualizado = Object.values(estadoFuentes())
    .map((f) => f.ultimo_exito ?? "")
    .sort()
    .at(-1);
  return (
    <footer className="tono-tinta mt-14 border-0">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm md:grid-cols-[1fr_2fr]">
        <div className="flex items-start gap-3">
          <Isotipo />
          <p className="titular text-2xl">Datos abiertos para hablar de salud.</p>
        </div>
        <div className="tenue space-y-2">
          <p>
            Sitio ciudadano e independiente, hecho solo con datos abiertos oficiales. No representa a
            ninguna entidad.
          </p>
          <p>Trabajo académico: {LINEA_DE_CREDITOS}.</p>
          {actualizado && <p>Última actualización de los datos: {fecha(actualizado)}.</p>}
          {[...new Set(citas)].map((cita) => (
            <p key={cita}>{cita}</p>
          ))}
          <p>
            <Link href="/metodologia/">Metodología, fuentes, licencias y descargas</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
