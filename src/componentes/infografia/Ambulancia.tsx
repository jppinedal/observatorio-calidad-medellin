/** Interior de una ambulancia bajo luz roja: ilustración propia, decorativa. */

export function InteriorAmbulancia({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 520" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <radialGradient id="lampara" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffb08a" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#ff3b30" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff1f1f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="techo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c0307" />
          <stop offset="1" stopColor="#8c0d15" />
        </linearGradient>
        <linearGradient id="piso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a060b" />
          <stop offset="1" stopColor="#0d0102" />
        </linearGradient>
        <linearGradient id="vidrio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2a31" />
          <stop offset="1" stopColor="#4c5a60" />
        </linearGradient>
      </defs>

      {/* Caja en perspectiva */}
      <rect width="800" height="520" fill="#160204" />
      <path d="M0 0h800L570 105H240Z" fill="url(#techo)" />
      <path d="M0 520 240 385h330l230 135Z" fill="url(#piso)" />
      <path d="M0 0l240 105v280L0 520Z" fill="#4d060c" />
      <path d="M800 0 570 105v280l230 135Z" fill="#5c0810" />

      {/* Fondo y puertas */}
      <rect x="240" y="105" width="330" height="280" fill="#a8121b" />
      <rect x="228" y="105" width="354" height="30" rx="6" fill="#d11b22" />
      <path d="M405 135v250" stroke="#4d060c" strokeWidth="4" />
      {[262, 430].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="160" width="122" height="152" rx="26" fill="#16040a" />
          <rect x={x} y="166" width="110" height="140" rx="20" fill="url(#vidrio)" />
        </g>
      ))}
      <g fill="#7d0f17" opacity="0.85">
        <circle cx="292" cy="190" r="20" />
        <circle cx="318" cy="182" r="14" />
        <circle cx="342" cy="196" r="10" />
      </g>
      <path
        d="M276 262h22l8-24 12 44 9-30 6 10h34"
        fill="none"
        stroke="#f3f6f7"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="318" y="292" fill="#f3f6f7" fontSize="20" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
        123
      </text>
      <path d="M252 330h140M418 330h140" stroke="#ff8a85" strokeWidth="5" strokeLinecap="round" />
      <rect x="302" y="346" width="46" height="26" rx="5" fill="#3a050a" />

      {/* Lámpara */}
      <circle cx="405" cy="76" r="150" fill="url(#lampara)" className="resplandor" />
      <ellipse cx="405" cy="76" rx="16" ry="8" fill="#ffd9a8" />
      <g fill="none" stroke="#2c0307" strokeWidth="5">
        <ellipse cx="300" cy="78" rx="38" ry="11" />
        <ellipse cx="510" cy="78" rx="38" ry="11" />
        <ellipse cx="190" cy="34" rx="48" ry="14" />
      </g>

      {/* Pared izquierda: repisa, maletines y camilla lateral */}
      <path d="M20 150 235 200M20 255 235 270" stroke="#a8121b" strokeWidth="5" />
      <g fill="#c9303a">
        <rect x="108" y="150" width="62" height="56" rx="12" />
        <rect x="174" y="172" width="50" height="46" rx="10" />
      </g>
      <path d="M122 150v56M190 172v46" stroke="#5c0810" strokeWidth="5" />
      <rect x="92" y="262" width="136" height="66" rx="18" fill="#17030a" />
      <path d="M0 360 232 322l22 16L0 428Z" fill="#6d0a13" />
      <path d="M0 360 232 322" stroke="#ff5f5a" strokeWidth="3" opacity="0.7" />
      <path d="M0 428 254 338v24L0 470Z" fill="#230307" />

      {/* Pared derecha: gabinetes de vidrio */}
      <g fill="#80101a" stroke="#ff6b64" strokeWidth="3" strokeOpacity="0.55">
        <path d="M590 130 640 112v118l-50 8Z" />
        <path d="M652 108 718 84v132l-66 12Z" />
        <path d="M732 79 800 54v148l-68 12Z" />
        <path d="M590 250 640 244v76l-50 2Z" />
        <path d="M652 243 718 235v100l-66-6Z" />
        <path d="M732 233 800 224v130l-68-10Z" />
      </g>
      <path d="M580 350 800 400" stroke="#ff6b64" strokeWidth="6" opacity="0.6" />
      <path d="M568 150c-16 30-16 90 4 130" stroke="#17030a" strokeWidth="22" strokeLinecap="round" fill="none" />

      {/* Camilla */}
      <path d="M398 338 516 330 556 362 420 372Z" fill="#b82530" />
      <path d="M420 372 556 362 646 428 452 452Z" fill="#2a0a1c" />
      <rect x="436" y="398" width="232" height="52" rx="26" transform="rotate(-5 552 424)" fill="#170612" />
      <path d="M470 462c60-14 130-22 200-20 18 2 20 28 0 30l-190 20c-26 2-32-24-10-30Z" fill="none" stroke="#e8b9a8" strokeWidth="9" />
      <path d="M492 490 470 520M648 472l20 48M505 452v68M628 446v66" stroke="#1a0206" strokeWidth="14" strokeLinecap="round" />
      <circle cx="478" cy="512" r="17" fill="#080001" />
      <circle cx="662" cy="508" r="17" fill="#080001" />
    </svg>
  );
}

/** Trazo de monitor cardiaco como separador. */
export function Pulso({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true" className={`pulso block w-full ${className}`}>
      <path
        d="M0 34h150l12-6 10 6h26l9-26 15 48 12-34 7 12h60l12-8 14 8h60l9-26 15 48 12-34 7 12h170"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
