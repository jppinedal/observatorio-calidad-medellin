/** Portada de urgencias con la luz roja del interior de una ambulancia. */

import { InteriorAmbulancia, Pulso } from "./Ambulancia";
import { PortadaEscena } from "./PortadaEscena";

export function PortadaSirena({
  titulo,
  children,
  destacado,
}: {
  titulo: string;
  children: React.ReactNode;
  destacado?: React.ReactNode;
}) {
  return (
    <PortadaEscena
      tono="tono-sirena"
      nombreFoto="urgencias"
      antetitulo="Cuando cada minuto cuenta"
      titulo={titulo}
      destacado={destacado}
      pie={
        <p className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-current px-4 py-1.5 text-sm font-semibold">
          En una emergencia, llame al 123
        </p>
      }
      escena={<InteriorAmbulancia className="absolute inset-0 size-full" />}
      separador={<Pulso className="h-12 text-[#ff6b72]" />}
    >
      {children}
    </PortadaEscena>
  );
}
