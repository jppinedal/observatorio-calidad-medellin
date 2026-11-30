/** Portada de experiencia del usuario: la consulta y la escala de caritas. */

import { ConsultaIlustrada } from "./ConsultaIlustrada";
import { PortadaEscena } from "./PortadaEscena";

export function PortadaConsulta({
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
      tono="tono-consulta"
      nombreFoto="experiencia"
      antetitulo="La voz de quienes usan el sistema"
      titulo={titulo}
      destacado={destacado}
      fundido={false}
      escena={<ConsultaIlustrada className="absolute inset-0 size-full" />}
      separador={null}
    >
      {children}
    </PortadaEscena>
  );
}
