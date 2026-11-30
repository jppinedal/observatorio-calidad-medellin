import Link from "next/link";

import { fecha } from "@/lib/formato";
import { catalogo, estadoFuentes } from "@/lib/servidor";

export function Pie() {
  const citas = Object.values(catalogo().fuentes)
    .map((f) => f.cita)
    .filter((c): c is string => Boolean(c));
  const actualizado = Object.values(estadoFuentes())
    .map((f) => f.ultimo_exito ?? "")
    .sort()
    .at(-1);
  return (
    <footer className="mt-10 border-t border-borde bg-superficie">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-sm text-suave">
        <p>
          Sitio ciudadano e independiente, hecho solo con datos abiertos oficiales. No representa a
          ninguna entidad.
        </p>
        {actualizado && <p>Última actualización de los datos: {fecha(actualizado)}.</p>}
        {[...new Set(citas)].map((cita) => (
          <p key={cita}>{cita}</p>
        ))}
        <p>
          <Link href="/metodologia/">Metodología, fuentes, licencias y descargas</Link>
        </p>
      </div>
    </footer>
  );
}
