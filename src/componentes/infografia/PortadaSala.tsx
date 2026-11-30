/** Portada de seguridad y efectividad: una sala de espera. */

import { PortadaEscena } from "./PortadaEscena";
import { SalaIlustrada } from "./SalaIlustrada";

export function PortadaSala({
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
      tono="tono-sala"
      nombreFoto="seguridad"
      antetitulo="En la sala de espera"
      titulo={titulo}
      destacado={destacado}
      escena={<SalaIlustrada className="absolute inset-0 size-full dark:brightness-[0.62]" />}
      separador={<div aria-hidden="true" className="h-3 bg-cinta" />}
    >
      {children}
    </PortadaEscena>
  );
}
