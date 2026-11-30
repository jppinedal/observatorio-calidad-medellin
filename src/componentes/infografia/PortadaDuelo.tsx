/** Portada de mortalidad: lápida con el total, silueta con guadaña y fecha de las cifras recientes. */

import { textoCifra } from "@/componentes/ui/Bloques";
import { fecha } from "@/lib/formato";
import type { Fila } from "@/lib/tipos";

import { Calendario, Lapida, Parca } from "./Duelo";

export function PortadaDuelo({
  titulo,
  children,
  definitiva,
  preliminar,
}: {
  titulo: string;
  children: React.ReactNode;
  /** Defunciones del último año completo de Medellín. */
  definitiva: Fila | undefined;
  /** Defunciones del año en curso, si las hay. */
  preliminar: Fila | undefined;
}) {
  return (
    <div className="tono-duelo aparece mb-10 overflow-hidden rounded-2xl">
      <div className="border-t-8 border-carmin px-5 pt-6 sm:px-8 lg:px-10">
        <p className="antetitulo tenue">Cifras sobre vidas perdidas</p>
        <h1 className="gotico mt-1 text-6xl sm:text-8xl lg:text-9xl">{titulo}</h1>
        <div className="mt-4 max-w-2xl text-sm sm:text-base">{children}</div>
      </div>
      <div className="grid items-end gap-6 px-5 pt-8 sm:px-8 md:grid-cols-[minmax(0,22rem)_1fr] lg:grid-cols-[minmax(0,22rem)_1fr_14rem] lg:px-10">
        {definitiva && (
          <Lapida className="mx-auto w-full max-w-sm">
            <p className="gotico text-4xl">Q. E. P. D.</p>
            <p className="cifra mt-4 text-6xl sm:text-7xl">{textoCifra(definitiva)}</p>
            <p className="mt-3 text-sm font-semibold">
              personas que vivían en Medellín murieron en {definitiva.periodo}
            </p>
            <p className="mt-3 text-xs">Cifra definitiva · corte {fecha(definitiva.fecha_corte)}</p>
          </Lapida>
        )}
        <div className="space-y-4 pb-8">
          {preliminar && (
            <div className="rounded-2xl bg-black/30 p-5">
              <Calendario
                fecha={preliminar.fecha_corte}
                rotulo={`Hasta este día van las cifras preliminares de ${preliminar.periodo}.`}
              />
              <p className="mt-4">
                <span className="cifra block text-4xl">{textoCifra(preliminar)}</span>
                <span className="tenue mt-1 block text-sm">
                  defunciones registradas en {preliminar.periodo}. Es un año incompleto y puede cambiar.
                </span>
              </p>
            </div>
          )}
        </div>
        <Parca className="hidden h-72 w-full self-end lg:block" />
      </div>
    </div>
  );
}
