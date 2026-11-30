/** Marcador de mapa con un botiquín: la imagen del buscador. Dibujo propio, decorativo. */

type Props = React.SVGProps<SVGSVGElement>;

export function PinBotiquin({ className = "size-12", ...resto }: Props) {
  return (
    <svg viewBox="0 0 200 260" aria-hidden="true" className={className} {...resto}>
      <path
        d="M100 256c-6 0-10-3-13-8C60 207 8 148 8 100 8 49 49 8 100 8s92 41 92 92c0 48-52 107-79 148-3 5-7 8-13 8Z"
        fill="#c8102e"
      />
      <path
        d="M100 243c-3 0-5-1-7-4C66 199 20 143 20 100c0-44 36-80 80-80s80 36 80 80c0 43-46 99-73 139-2 3-4 4-7 4Z"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
      />
      <circle cx="100" cy="97" r="61" fill="#fff" />
      <path d="M79 76v-9a8 8 0 0 1 8-8h26a8 8 0 0 1 8 8v9" fill="none" stroke="#c8102e" strokeWidth="8" />
      <rect x="62" y="74" width="76" height="56" rx="7" fill="#c8102e" />
      <path d="M92 85h16v9h10v16h-10v10H92v-10H82V94h10Z" fill="#fff" />
    </svg>
  );
}
