"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PAGINAS } from "@/lib/secciones";

export function Navegacion() {
  const actual = usePathname();
  return (
    <nav aria-label="Secciones">
      <ul className="flex flex-wrap gap-1">
        {PAGINAS.map(({ ruta, titulo }) => {
          const activa = ruta === "/" ? actual === "/" : actual.startsWith(ruta.replace(/\/$/, ""));
          return (
            <li key={ruta}>
              <Link
                href={ruta}
                aria-current={activa ? "page" : undefined}
                className={`inline-flex min-h-9 items-center rounded-md px-3 text-sm no-underline ${
                  activa
                    ? "bg-acento font-semibold text-sobre-acento"
                    : "text-texto hover:bg-realce"
                }`}
              >
                {titulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
