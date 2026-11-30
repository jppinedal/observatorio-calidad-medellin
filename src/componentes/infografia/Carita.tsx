/**
 * Caritas de la escala de respuesta de la encuesta: color y gesto, siempre con su texto al
 * lado. El rojo y el verde solo describen respuestas; no juzgan territorios ni EPS.
 */

export type Animo = "muy-bueno" | "bueno" | "neutro" | "malo" | "muy-malo";

export const ANIMOS: Record<Animo, { color: string; rasgos: string }> = {
  "muy-bueno": { color: "#0b6b2f", rasgos: "#ffffff" },
  bueno: { color: "#4fa62c", rasgos: "#ffffff" },
  neutro: { color: "#f2c200", rasgos: "#2b2200" },
  malo: { color: "#e8590c", rasgos: "#ffffff" },
  "muy-malo": { color: "#a90f18", rasgos: "#ffffff" },
};

const BOCAS: Record<Animo, { d: string; llena?: boolean }> = {
  "muy-bueno": { d: "M5.8 13.4h12.4c-.5 4-3 6-6.2 6s-5.7-2-6.200-6Z", llena: true },
  bueno: { d: "M7 14.2q5 5 10 0" },
  neutro: { d: "M7.500 16h9" },
  malo: { d: "M7.500 17.200q4.5-3 9 0" },
  "muy-malo": { d: "M7 18.600q5-6.400 10 0M5.800 5.600l4 1.600M18.200 5.600l-4 1.600" },
};

type Props = React.SVGProps<SVGSVGElement> & {
  animo: Animo;
  /** Color del fondo cuando identifica un territorio en lugar de una respuesta. */
  color?: string;
};

export function Carita({ animo, color, className = "size-6", ...resto }: Props) {
  const { color: propio, rasgos } = ANIMOS[animo];
  const boca = BOCAS[animo];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} {...resto}>
      <circle cx="12" cy="12" r="11.5" fill={color ?? propio} />
      <ellipse cx="12" cy="5.4" rx="6.5" ry="3" fill="#fff" opacity="0.16" />
      <g fill={color ? "#ffffff" : rasgos}>
        <ellipse cx="8.3" cy="9.4" rx="1.5" ry="1.9" />
        <ellipse cx="15.7" cy="9.4" rx="1.5" ry="1.9" />
      </g>
      <path
        d={boca.d}
        fill={boca.llena ? (color ? "#ffffff" : rasgos) : "none"}
        stroke={color ? "#ffffff" : rasgos}
        strokeWidth={boca.llena ? 0.5 : 1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Casilla sin carita: lo que no entra en la cifra. */
export function SinCarita() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-full text-texto opacity-15">
      <circle cx="12" cy="12" r="11.5" fill="currentColor" />
    </svg>
  );
}
