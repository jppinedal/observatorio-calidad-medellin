/** Iconos propios para las infografías. Todos decorativos: el texto va siempre al lado. */

export interface PropsIcono {
  className?: string;
}

function Lienzo({ className = "size-6", children }: PropsIcono & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

export function Persona(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <circle cx="12" cy="4.2" r="3.2" />
      <path d="M8 8.5h8a2.5 2.5 0 0 1 2.5 2.5v5h-2.4v-4h-.8v11h-2.7v-6.5h-1.2V23H8.700V12h-.8v4H5.5v-5A2.500 2.500 0 0 1 8 8.5Z" />
    </Lienzo>
  );
}

export function Corazon(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M12 21.5C6 17.4 2 13.600 2 8.900A5 5 0 0 1 12 6.300 5 5 0 0 1 22 8.900c0 4.700-4 8.500-10 12.600Z" />
    </Lienzo>
  );
}

export function Cinta(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M12 2c3.300 0 5.500 1.700 5.500 4.400 0 1.600-.800 3.400-2.300 5.500L20 19.600 16.300 22 12 15.500 7.700 22 4 19.600l4.800-7.7C7.300 9.800 6.500 8 6.500 6.400 6.500 3.700 8.700 2 12 2Zm0 2.600c-1.600 0-2.6.7-2.6 2 0 .9.900 2.500 2.6 4.600 1.700-2.100 2.600-3.700 2.600-4.600 0-1.300-1-2-2.600-2Z" />
    </Lienzo>
  );
}

export function Microbio(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <circle cx="12" cy="12" r="5.5" />
      <g stroke="currentColor" strokeWidth="1.800" strokeLinecap="round">
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2.1 2.100M16.9 16.900 19 19M19 5l-2.1 2.100M7.100 16.900 5 19" />
      </g>
    </Lienzo>
  );
}

export function Bebe(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-3.200 8.2a1.400 1.400 0 1 1 0-2.800 1.4 1.400 0 0 1 0 2.8Zm6.4 0a1.4 1.4 0 1 1 0-2.800 1.4 1.4 0 0 1 0 2.8ZM12 17.5c-2 0-3.5-1.2-4-2.800h8c-.5 1.600-2 2.800-4 2.800Z" />
      <path d="M12 3c-.5-1.7 1.300-2.6 2.500-1.600" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" />
    </Lienzo>
  );
}

export function Choque(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M3 13.5 5 9.3A2 2 0 0 1 6.8 8h6.400a2 2 0 0 1 1.700 1l2.3 3.800c.8.3 1.3 1 1.3 1.900V18h-2a2.300 2.300 0 0 1-4.6 0H8.600A2.300 2.300 0 0 1 4 18H2v-3.200c0-.5.400-1.1 1-1.300Zm3.700-3.6-1.3 2.7h8.7l-1.600-2.7Z" />
      <path d="m17 7 1.500-4M19.5 9l3.500-2.500M20 12h3" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" />
    </Lienzo>
  );
}

export function Interrogacion(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1.300 15.8h-2.600v-2.5h2.600Zm1.5-6.600c-.9.8-1.500 1.2-1.500 2.400h-2.600c0-2.100 1.200-3 2.1-3.800.7-.6 1-.9 1-1.600 0-.9-.7-1.500-1.8-1.500s-1.8.700-1.9 1.800L7.500 8.2C7.800 5.900 9.600 4.5 12.100 4.5c2.600 0 4.400 1.500 4.400 3.600 0 1.500-.9 2.3-1.7 3.100Z" />
    </Lienzo>
  );
}

export function Cruz(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M8.5 2h7v6.500H22v7h-6.5V22h-7v-6.5H2v-7h6.5Z" />
    </Lienzo>
  );
}

export function Ambulancia(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M2 6.5A1.500 1.5 0 0 1 3.5 5h10A1.500 1.5 0 0 1 15 6.500V8h3.200c.5 0 .9.200 1.2.6l2.3 3.200c.2.3.3.600.3.900V17h-2.100a2.600 2.600 0 0 1-5 0H9.600a2.600 2.600 0 0 1-5 0H3.5A1.500 1.500 0 0 1 2 15.500Zm5.300.9v2H5.3v2.4h2v2h2.4v-2h2V9.400h-2v-2ZM16 9.8v3h4l-2.1-3ZM7.100 17.700a1.200 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Zm10.3 0a1.200 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z" />
      <rect x="6" y="2.500" width="5" height="2" rx="1" />
    </Lienzo>
  );
}

export function Latido(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path d="M2 13h5l2-6 4 12 3-9 1.5 3H22" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
    </Lienzo>
  );
}

/** Silla de sala de espera vista de frente: respaldo perforado, apoyabrazos y patas abiertas. */
export function SillaEspera(props: PropsIcono) {
  return (
    <Lienzo {...props}>
      <path
        fillRule="evenodd"
        d="M7 1.5h10a2 2 0 0 1 2 2V13H5V3.500a2 2 0 0 1 2-2ZM7.500 4v1.800h1.8V4Zm3.600 0v1.8h1.8V4Zm3.600 0v1.8h1.8V4ZM7.5 7.700v1.8h1.8V7.700Zm3.600 0v1.8h1.8V7.700Zm3.600 0v1.8h1.8V7.700Z"
      />
      <rect x="2.5" y="14" width="19" height="2.8" rx="1.200" />
      <path
        d="M2.2 14v-3.200h2M21.800 14v-3.200h-2M8 16.8 4.500 22.500M16 16.8l3.500 5.700"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.700"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Lienzo>
  );
}

/** Icono de cada grupo de causas de la lista 6/67 de la OPS. */
export const ICONO_DE_CAUSA: Record<string, (props: PropsIcono) => React.ReactNode> = {
  "Enfermedades del sistema circulatorio": Corazon,
  "Neoplasias (tumores)": Cinta,
  "Enfermedades transmisibles": Microbio,
  "Afecciones originadas en el período perinatal": Bebe,
  "Causas externas": Choque,
  "Signos, síntomas y afecciones mal definidas": Interrogacion,
  "Todas las demás enfermedades": Cruz,
};
