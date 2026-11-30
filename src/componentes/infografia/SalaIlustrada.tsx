/** Sala de espera con hileras de sillas: ilustración propia, decorativa. */

const NEGRO = "#1d1d21";
const CROMO = "#b9c0c7";
const CINTA = "#f2b705";

/** Pata cromada en forma de A, con sus topes. */
function Pata({ x, y, alto, ancho }: { x: number; y: number; alto: number; ancho: number }) {
  const izquierda = x - ancho;
  const derecha = x + ancho * 0.8;
  return (
    <g>
      <g fill="none" stroke={CROMO} strokeWidth={Math.max(4, ancho / 7)} strokeLinecap="round">
        <path d={`M${x} ${y}v${alto * 0.3}Q${x - ancho * 0.1} ${y + alto * 0.65} ${izquierda} ${y + alto}`} />
        <path d={`M${x} ${y + alto * 0.3}Q${x + ancho * 0.15} ${y + alto * 0.6} ${derecha} ${y + alto * 0.82}`} />
      </g>
      <g fill="#8e969d">
        <ellipse cx={izquierda} cy={y + alto + 2} rx={ancho / 7} ry={ancho / 18} />
        <ellipse cx={derecha} cy={y + alto * 0.82 + 2} rx={ancho / 8} ry={ancho / 20} />
      </g>
    </g>
  );
}

/** Respaldo perforado con marco cromado, visto desde atrás. */
function Respaldo({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const forma = `M${x + w * 0.07} ${y}Q${x + w / 2} ${y - h * 0.07} ${x + w * 0.93} ${y}L${x + w} ${y + h * 0.82}Q${x + w / 2} ${y + h * 0.95} ${x} ${y + h * 0.82}Z`;
  const marco = Math.max(3, w * 0.045);
  return (
    <g>
      <path d={forma} fill={NEGRO} />
      <path d={forma} fill="url(#perforado)" transform={`translate(${x + w / 2} ${y + h * 0.42}) scale(0.78 0.7) translate(${-x - w / 2} ${-y - h * 0.42})`} />
      <g fill="none" stroke={CROMO} strokeWidth={marco} strokeLinecap="round">
        <path d={`M${x + w * 0.07} ${y}L${x} ${y + h * 0.82}q0 ${h * 0.16} ${w * 0.16} ${h * 0.2}`} />
        <path d={`M${x + w * 0.93} ${y}L${x + w} ${y + h * 0.82}q0 ${h * 0.16} ${-w * 0.16} ${h * 0.2}`} />
      </g>
    </g>
  );
}

export function SalaIlustrada({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 520" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <pattern id="perforado" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" fill="#d8d4ca" opacity="0.55" />
        </pattern>
      </defs>

      {/* Techo, pared y piso */}
      <rect width="800" height="520" fill="#e7e2d6" />
      <path d="M0 0h800v62L0 96Z" fill="#f6f4ee" />
      <g fill="#fffdf2" stroke="#d9d3c3" strokeWidth="3">
        <ellipse cx="140" cy="50" rx="17" ry="7" />
        <ellipse cx="370" cy="34" rx="19" ry="8" />
        <ellipse cx="610" cy="24" rx="21" ry="8" />
      </g>
      <path d="M0 318 800 296v224H0Z" fill="#d3cfc5" />
      <g stroke="#bcb7ab" strokeWidth="1.5">
        <path d="M0 356 800 330M0 412 800 382M0 492 800 456" />
        <path d="M180 314-160 520M290 311 90 520M400 308 340 520M510 305 590 520M620 302 840 500M730 298 900 392" />
      </g>

      {/* Mostrador */}
      <path d="M0 236h150v82L0 324Z" fill="#7b5a40" />
      <path d="M0 226h158v14H0Z" fill="#efe8d8" />
      <g fill="#2f7d5b">
        <rect x="62" y="214" width="62" height="6" rx="2" />
        <rect x="70" y="206" width="50" height="6" rx="2" />
      </g>

      {/* Reloj, pantalla y cuadros */}
      <circle cx="104" cy="152" r="25" fill="#fff" stroke="#6a665d" strokeWidth="5" />
      <path d="M104 136v17l12 7" fill="none" stroke="#2a2823" strokeWidth="3.5" strokeLinecap="round" />
      <g transform="rotate(-7 252 142)">
        <rect x="196" y="106" width="112" height="72" rx="5" fill="#141417" />
        <rect x="202" y="112" width="100" height="60" fill="#2b4159" />
        <path d="M212 144h22l7-16 10 30 8-22 6 8h28" fill="none" stroke="#e9f4ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g stroke="#23211d" strokeWidth="4" fill="#fbfaf5">
        <rect x="356" y="124" width="62" height="90" />
        <rect x="468" y="158" width="38" height="52" />
        <rect x="540" y="164" width="38" height="52" />
      </g>
      <g fill="#2f6f9f">
        <rect x="364" y="170" width="46" height="34" />
        <rect x="364" y="134" width="46" height="8" />
      </g>
      <path d="M476 170h22M476 182h22M476 194h14M548 176h22M548 188h22M548 200h14" stroke="#8b867a" strokeWidth="3" />

      {/* Carro metálico, puerta y columna */}
      <g fill="#c3c9ce" stroke="#8e969d" strokeWidth="2">
        <rect x="582" y="232" width="52" height="62" rx="3" />
        <path d="M582 252h52M582 272h52M576 226h64" fill="none" />
      </g>
      <g fill="#55534d">
        <circle cx="590" cy="302" r="5" />
        <circle cx="626" cy="301" r="5" />
      </g>
      <rect x="652" y="146" width="66" height="153" fill="#86674c" stroke="#bdb6a6" strokeWidth="6" />
      <rect x="678" y="164" width="12" height="42" fill="#f4efc6" />
      <rect x="734" y="68" width="66" height="240" fill="#f2efe7" />
      <g fill="#12724c">
        <rect x="746" y="120" width="42" height="15" rx="2" />
        <rect x="746" y="139" width="42" height="15" rx="2" />
      </g>
      <path d="M752 127.500h24m-6-4 6 4-6 4M782 146.500h-24m6-4-6 4 6 4" fill="none" stroke="#fff" strokeWidth="2.5" />

      {/* Hilera del fondo */}
      <g opacity="0.98">
        <Pata x={196} y={324} alto={46} ancho={30} />
        <Pata x={402} y={318} alto={46} ancho={30} />
        {[168, 236, 304, 372].map((x, i) => (
          <Respaldo key={x} x={x} y={258 - i * 2} w={60} h={66} />
        ))}
        <path d="M164 320 436 312v11L164 332Z" fill="#141417" />
      </g>

      {/* Silla lateral con la cinta en cruz */}
      <g>
        <Pata x={118} y={420} alto={78} ancho={72} />
        <path d="M-10 316 44 310 66 392-10 410Z" fill={NEGRO} />
        <path d="M-6 322 38 318 56 386-6 400Z" fill="url(#perforado)" />
        <path d="M2 396 128 366 196 394 64 430Z" fill="#6d737a" />
        <path d="M2 396 128 366 196 394 64 430Z" fill="url(#perforado)" />
        <path d="M62 383 134 413M146 382 52 413" stroke={CINTA} strokeWidth="11" />
        <path d="M64 430 196 394v12L64 444Z" fill="#141417" />
        <path d="M60 372C104 332 196 330 196 372c0 26-14 36-34 44" fill="none" stroke={CROMO} strokeWidth="10" strokeLinecap="round" />
      </g>

      {/* Hilera cercana */}
      <g>
        <path d="M574 364 668 352 704 424 604 440Z" fill="#33333a" />
        <path d="M574 364 668 352 704 424 604 440Z" fill="url(#perforado)" />
        <path d="M606 396 688 383" stroke={CINTA} strokeWidth="13" />
        <Pata x={512} y={438} alto={70} ancho={92} />
        <Respaldo x={420} y={290} w={178} h={140} />
        <Respaldo x={636} y={304} w={190} h={150} />
        <path d="M424 410 810 462v36L424 440Z" fill="#141417" />
        <ellipse cx="520" cy="437" rx="13" ry="6" fill="none" stroke="#8e969d" strokeWidth="2" />
      </g>
    </svg>
  );
}
