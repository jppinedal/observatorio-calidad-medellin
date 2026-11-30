"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { PAGINAS } from "@/lib/secciones";

export function Navegacion() {
  const actual = usePathname();
  const lista = useRef<HTMLUListElement>(null);

  // En pantallas angostas el menú se desplaza: la página actual queda a la vista.
  useEffect(() => {
    const contenedor = lista.current;
    const activa = contenedor?.querySelector<HTMLElement>("[aria-current]");
    if (contenedor && activa) contenedor.scrollLeft = activa.offsetLeft - contenedor.offsetLeft - 16;
  }, [actual]);

  return (
    <nav aria-label="Secciones">
      <ul ref={lista} className="-mx-1 flex gap-1.5 overflow-x-auto p-1">
        {PAGINAS.map(({ ruta, titulo }) => {
          const activa = ruta === "/" ? actual === "/" : actual.startsWith(ruta.replace(/\/$/, ""));
          return (
            <li key={ruta} className="shrink-0">
              <Link href={ruta} aria-current={activa ? "page" : undefined} className="pildora min-h-9">
                {titulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
