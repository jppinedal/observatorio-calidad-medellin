/** Portada del buscador: el mapa de comunas de Medellín con el marcador encima. */

import { comunas } from "@/lib/servidor";
import { trazarMapa } from "@/lib/trazado";

import { PinBotiquin } from "./PinBotiquin";
import { PortadaEscena } from "./PortadaEscena";

const ANCHO = 800;
const ALTO = 520;

function Plano() {
  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-0 size-full"
    >
      <g className="fill-superficie stroke-suave" strokeWidth="1.2" strokeLinejoin="round">
        {trazarMapa(comunas(), ANCHO, ALTO, 24).map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <ellipse cx="400" cy="398" rx="86" ry="14" fill="#000" opacity="0.2" />
      <g className="flota">
        <PinBotiquin x="290" y="96" width="220" height="286" className="" />
      </g>
    </svg>
  );
}

export function PortadaPlano({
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
      tono="tono-plano"
      nombreFoto="buscador"
      antetitulo="Registro de prestadores"
      titulo={titulo}
      destacado={destacado}
      pie={
        <p className="tenue mt-4 max-w-md text-xs">
          El mapa es de contexto y el marcador no señala ninguna sede: el registro no trae coordenadas.
          Límites de las comunas: Alcaldía de Medellín.
        </p>
      }
      fundido={false}
      escena={<Plano />}
      separador={<div aria-hidden="true" className="h-3 bg-carmin" />}
    >
      {children}
    </PortadaEscena>
  );
}
