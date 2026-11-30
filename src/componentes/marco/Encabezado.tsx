import Link from "next/link";

import { BotonTema } from "./BotonTema";
import { Isotipo } from "./Marca";
import { Navegacion } from "./Navegacion";

export function Encabezado() {
  return (
    // Solo se queda fija en pantallas amplias: en un móvil o una pantalla baja taparía mucho.
    <header className="top-0 z-[1100] border-b border-borde bg-fondo/95 backdrop-blur [@media(min-width:768px)_and_(min-height:640px)]:sticky">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-2">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-3 text-texto no-underline">
            <Isotipo />
            <span className="min-w-0">
              <span className="titular block text-xl">Observatorio</span>
              <span className="antetitulo tenue block truncate text-[0.6rem]">
                Calidad hospitalaria · Medellín
              </span>
            </span>
          </Link>
          <BotonTema />
        </div>
        {/* En pantallas angostas el menú se desplaza de lado. */}
        <Navegacion />
      </div>
    </header>
  );
}
