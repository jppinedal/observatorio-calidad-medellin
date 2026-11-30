import Link from "next/link";

import { BotonTema } from "./BotonTema";
import { Navegacion } from "./Navegacion";

export function Encabezado() {
  return (
    <header className="border-b border-borde bg-superficie">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-base font-semibold text-texto no-underline">
            Observatorio de calidad hospitalaria
            <span className="block text-sm font-normal text-suave">Medellín, con datos abiertos</span>
          </Link>
          <BotonTema />
        </div>
        <Navegacion />
      </div>
    </header>
  );
}
