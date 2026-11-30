/**
 * Las cuatro escenas de la portada: cuerpo en el escáner, corazón, monitor de cuidados
 * intensivos e instrumentos para tomar la tensión. Dibujos propios y decorativos: no llevan
 * cifras ni personas reconocibles. Se componen entre x = 440 y x = 1000 y se ven sin recortes.
 */

const FONDO = "#05070b";

function Lienzo({ id, luz, children }: { id: string; luz: string; children: React.ReactNode }) {
  return (
    <svg viewBox="440 0 560 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true" className="acercar size-full">
      <defs>
        <radialGradient id={`ptd-luz-${id}`}>
          <stop offset="0" stopColor={luz} stopOpacity="0.34" />
          <stop offset="0.55" stopColor={luz} stopOpacity="0.1" />
          <stop offset="1" stopColor={luz} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ptd-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7f9fb" />
          <stop offset="0.45" stopColor="#8e98a2" />
          <stop offset="0.7" stopColor="#d8dee4" />
          <stop offset="1" stopColor="#4d565f" />
        </linearGradient>
      </defs>
      <rect width="1000" height="440" fill={FONDO} />
      <circle cx="764" cy="214" r="390" fill={`url(#ptd-luz-${id})`} />
      {children}
    </svg>
  );
}

/** Trazo fino con un destello que lo recorre. */
function Senal({ d, color, ancho = 1.8, retraso = 0 }: { d: string; color: string; ancho?: number; retraso?: number }) {
  const estilo = { animationDelay: `${retraso}s` };
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeWidth={ancho} opacity="0.3" />
      <path d={d} strokeWidth={ancho * 4} opacity="0.12" pathLength={100} className="rastro" style={estilo} />
      <path d={d} strokeWidth={ancho} pathLength={100} className="rastro" style={estilo} />
    </g>
  );
}

/** La misma figura reflejada respecto del eje del cuerpo. */
function Simetrico({ eje, children }: { eje: number; children: React.ReactNode }) {
  return (
    <>
      {children}
      <g transform={`translate(${eje * 2} 0) scale(-1 1)`}>{children}</g>
    </>
  );
}

export function CuerpoEnEscaner() {
  const cian = "#7fdcff";
  return (
    <Lienzo id="cuerpo" luz="#1597d4">
      <g stroke={cian} opacity="0.07">
        <path d={Array.from({ length: 24 }, (_, i) => `M${440 + i * 24} 0v440`).join("")} />
        <path d={Array.from({ length: 19 }, (_, i) => `M440 ${i * 24}h560`).join("")} />
      </g>
      <g fill="none" stroke={cian}>
        <circle cx="760" cy="214" r="176" opacity="0.16" />
        <circle cx="760" cy="214" r="198" strokeDasharray="2 10" opacity="0.4" className="guiones" />
        <ellipse cx="760" cy="416" rx="128" ry="17" opacity="0.5" />
        <ellipse cx="760" cy="416" rx="94" ry="12" strokeWidth="2" strokeDasharray="26 12" className="guiones" />
      </g>
      {/* Silueta */}
      <g fill={cian} fillOpacity="0.07" stroke={cian} strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round">
        <ellipse cx="760" cy="58" rx="22" ry="29" />
        <Simetrico eje={760}>
          <path d="M760 90h10c1 10 3 15 9 18 14 6 34 7 44 18s12 30 15 48 9 36 16 52 15 30 17 41-6 14-12 8c-8-10-14-23-22-37s-15-34-21-55c-3-10-5-16-7-18-2 22-9 40-9 56s9 29 9 46c0 27-5 48-9 69-3 17 0 33-4 52l2 14c6 8 4 12-6 12h-12c-6 0-6-6-3-14 1-20-3-36-3-52 0-17 3-31-1-52-2-17-7-30-13-38" />
        </Simetrico>
      </g>
      {/* Esqueleto */}
      <g fill="none" stroke="#d6f4ff" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round">
        <path d="M760 90v166" strokeWidth="5" strokeDasharray="5 3" />
        <Simetrico eje={760}>
          <path d="M763 116c12 6 28 5 46 12M762 258c8-8 22-12 30-4s2 22-10 22-14-6-20-4M776 282l8 62 3 58M816 140l14 46 24 56 12 26" />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M764 ${128 + i * 12}c${14 - i} -6 ${30 - i} -2 ${33 - i} ${13 - i * 0.6}`} />
          ))}
        </Simetrico>
      </g>
      {/* Corazón y vasos */}
      <path d="M769 160c-8 30-9 60-9 92m11-90c14 24 18 52 14 94M768 148c-4-18-6-32-6-52" fill="none" stroke="#ff5468" strokeWidth="1.6" opacity="0.75" />
      <g className="latir">
        <circle cx="773" cy="157" r="27" fill="#ff3b52" opacity="0.18" />
        <path d="M773 172c-15-9-20-18-16-26 3-6 12-6 16 0 4-6 13-6 16 0 4 8-1 17-16 26Z" fill="#ff4560" />
      </g>
      {/* Lecturas sin cifras */}
      <path d="M790 150 850 104h34" fill="none" stroke={cian} strokeOpacity="0.7" strokeDasharray="3 5" className="fluir" />
      <g fill="#0a1d28" fillOpacity="0.75" stroke={cian} strokeOpacity="0.3">
        <rect x="884" y="66" width="102" height="76" rx="8" />
        <rect x="892" y="264" width="94" height="92" rx="8" />
      </g>
      <Senal color={cian} d="M894 108h18l4-6 5 6h7l4-20 6 32 5-12h33" />
      <g fill={cian} opacity="0.8">
        {[30, 48, 38, 62, 44, 56, 34].map((alto, i) => (
          <rect key={i} x={902 + i * 11} y={344 - alto} width="5" height={alto} rx="2" className="respirar" style={{ animationDelay: `${-i * 0.3}s` }} />
        ))}
      </g>
      <g className="rastrear">
        <rect x="648" y="26" width="224" height="26" fill={cian} opacity="0.1" />
        <rect x="648" y="52" width="224" height="1.5" fill="#d6f6ff" />
      </g>
    </Lienzo>
  );
}

export function CorazonVivo() {
  const vasos = [
    "M726 168C676 122 652 66 596 6", "M786 92C794 56 826 30 880-6", "M862 204C914 186 952 148 1004 140",
    "M872 300C916 328 938 376 1004 398", "M696 276C644 306 606 376 516 416", "M756 346C744 386 712 430 706 470",
    "M650 76C606 82 570 60 534 72", "M916 176C928 124 962 100 970 56", "M624 358C600 334 548 346 510 316",
    "M914 354C890 396 900 434 872 466",
  ];
  const ramas = [
    "M676 122c-30 2-52-14-78-8M652 76c6-30-8-46-2-70M826 40c26 6 40-4 54-26M914 186c8 30 40 38 62 66",
    "M938 376c-6 30 10 46 6 68M606 376c-34-8-50 6-76-2M712 430c-24 2-38 18-60 16M952 148c4-32 28-40 46-58",
    "M644 306c-26-22-58-12-84-30M890 396c30 4 48 24 74 22M572 66c-8-24-30-30-40-52",
  ];
  const motas = [
    [560, 60], [610, 180], [575, 300], [640, 400], [690, 40], [880, 60], [940, 230], [905, 420],
    [975, 310], [530, 150], [820, 20], [655, 340], [955, 100],
  ];
  return (
    <Lienzo id="corazon" luz="#d21f3a">
      <defs>
        <radialGradient id="ptd-musculo" cx="0.38" cy="0.32" r="0.78">
          <stop offset="0" stopColor="#ffd9dc" stopOpacity="0.6" />
          <stop offset="0.42" stopColor="#ff4760" stopOpacity="0.42" />
          <stop offset="1" stopColor="#6d0819" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <g fill="#fff" fillOpacity="0.03" stroke="#fff" strokeOpacity="0.09">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={582 + Math.abs(4 - i) * 3} y={-8 + i * 48} width="44" height="33" rx="14" />
        ))}
      </g>
      <g fill="none" stroke="#ffd0d4" strokeOpacity="0.09" strokeWidth="9" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M626 ${24 + i * 56}C736 ${-10 + i * 56} 922 ${6 + i * 56} 1004 ${96 + i * 56}M574 ${28 + i * 56}C530 ${8 + i * 56} 480 ${24 + i * 56} 450 ${68 + i * 56}`} />
        ))}
      </g>
      <g fill="none" stroke="#ff6d7e" strokeLinecap="round">
        {ramas.map((d) => (
          <path key={d} d={d} strokeWidth="0.9" opacity="0.45" />
        ))}
        {vasos.map((d, i) => (
          <g key={d}>
            <path d={d} strokeWidth="10" opacity="0.09" />
            <path d={d} strokeWidth="1.6" opacity="0.65" />
            <path d={d} stroke="#ffe4e7" strokeWidth="1.8" className="fluir" style={{ animationDelay: `${-i * 0.3}s` }} />
          </g>
        ))}
      </g>
      <g transform="translate(0 -44)">
        <g className="latir">
          <g fill="none" strokeLinecap="round">
            <path d="M744 214C732 140 748 94 794 90s64 30 58 68c-3 18-16 28-18 48" stroke="#ff5a6e" strokeWidth="28" opacity="0.22" />
            <path d="M729 214C714 136 734 76 795 74s83 44 74 90c-4 18-16 26-18 42M760 214c-10-54-4-102 32-106s42 22 42 46c0 18-16 30-16 52M712 214 702 96M738 206 730 98M782 214c12-42 44-56 92-44M792 232c16-34 48-44 88-32" stroke="#ffb3bc" strokeWidth="1.4" />
          </g>
          <path d="M698 206c-46 40-46 126 12 170 58 45 140 66 176 36 34-30 14-124-24-176-24-32-62-42-90-34-26-20-52-18-74 4Z" fill="url(#ptd-musculo)" stroke="#ffc4cb" strokeWidth="1.8" />
          <g fill="none" stroke="#ffdde1" strokeWidth="1" opacity="0.6" strokeLinecap="round">
            <path d="M718 236c44 36 66 108 150 160M696 290c46 10 70 52 80 96M796 220c44 38 68 94 76 156M742 262c30-6 54 6 70 28M760 330c24-2 46 10 56 30M706 244c14 34 6 66 22 98M820 260c18 6 36 0 48 14M730 358c28-4 36 14 58 18M838 330c10 20 28 24 34 44" />
            <circle cx="796" cy="232" r="17" />
            <circle cx="755" cy="240" r="11" />
          </g>
        </g>
      </g>
      {motas.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.2 + (i % 3) * 0.7} fill="#ffc6cd" opacity="0.7" className="deriva" style={{ animationDelay: `${-i * 0.55}s` }} />
      ))}
    </Lienzo>
  );
}

export function MonitorUci() {
  return (
    <Lienzo id="uci" luz="#0f9c8a">
      <defs>
        <linearGradient id="ptd-carcasa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#41545e" />
          <stop offset="1" stopColor="#141d23" />
        </linearGradient>
      </defs>
      {/* Luces del techo y equipos al fondo, fuera de foco */}
      <g stroke="#cdfaff" strokeLinecap="round">
        <path d="M494 26 600 64M680 78l62-58" strokeWidth="26" opacity="0.05" />
        <path d="M494 26 600 64M680 78l62-58" strokeWidth="5" opacity="0.6" />
      </g>
      <g fill="#7fe9d8" opacity="0.07">
        <rect x="470" y="196" width="98" height="62" rx="9" />
        <rect x="484" y="276" width="84" height="48" rx="9" />
      </g>
      <path d="M484 228h18l5-12 7 20 6-8h40" fill="none" stroke="#57f0b4" strokeWidth="1.4" opacity="0.35" />
      <path d="M390 440c64-76 140-90 230-62 74 22 120-20 204 2 54 16 90 34 120 60Z" fill="#0b2a31" opacity="0.8" />
      {/* Soporte y bolsa */}
      <path d="M944 0v440" stroke="url(#ptd-metal)" strokeWidth="7" opacity="0.55" />
      <path d="M944 220h-54" stroke="#2b3b43" strokeWidth="14" />
      <rect x="958" y="22" width="36" height="78" rx="12" fill="#d8f6ff" fillOpacity="0.09" stroke="#d8f6ff" strokeOpacity="0.45" />
      <rect x="962" y="56" width="28" height="40" rx="9" fill="#8fe6ff" fillOpacity="0.22" />
      {/* Monitor */}
      <rect x="610" y="82" width="288" height="248" rx="20" fill="url(#ptd-carcasa)" stroke="#fff" strokeOpacity="0.14" />
      <rect x="626" y="100" width="224" height="184" rx="8" fill="#01060a" />
      <path d={Array.from({ length: 6 }, (_, i) => `M626 ${126 + i * 28}h224`).join("") + Array.from({ length: 7 }, (_, i) => `M${654 + i * 28} 100v184`).join("")} stroke="#57f0d0" opacity="0.07" />
      <Senal color="#57f0b4" d="M638 146h26l5-5 6 5h10l5-30 7 48 6-18h26l5-5 6 5h10l5-30 7 48 6-18h30l5-5 6 5h14" />
      <Senal color="#5ccfff" retraso={-0.7} d="M638 196q12-18 23 0t23 0 23 0 23 0 23 0 23 0 23 0 23 0 16 0" />
      <Senal color="#ffd27a" retraso={-1.5} d="M638 256h14l9-34 9 34h18l9-34 9 34h18l9-34 9 34h18l9-34 9 34h18l9-34 9 34h14" />
      <path d="M626 100h130L626 220Z" fill="#fff" opacity="0.035" />
      <g fill="#c9dde3" opacity="0.5">
        {[116, 148, 180, 212].map((y) => (
          <rect key={y} x="864" y={y} width="20" height="20" rx="5" />
        ))}
        {[638, 668, 698, 728, 758, 788, 818].map((x) => (
          <rect key={x} x={x} y="298" width="22" height="9" rx="3" />
        ))}
      </g>
      <circle cx="874" cy="256" r="13" fill="url(#ptd-metal)" />
      <circle cx="862" cy="312" r="10" fill="#57f0b4" opacity="0.2" />
      <circle cx="862" cy="312" r="3.5" fill="#57f0b4" />
      {/* Sondas */}
      {[
        "M976 100C976 190 900 130 884 200",
        "M976 122C990 280 918 392 800 390S640 366 590 440",
        "M656 330C642 404 560 372 530 440",
      ].map((d, i) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="#d2f4ff" strokeWidth="3.4" opacity="0.2" />
          <path d={d} stroke="#c4f3ff" strokeWidth="1.2" opacity="0.8" className="fluir" style={{ animationDelay: `${-i * 0.4}s` }} />
        </g>
      ))}
      <circle cx="976" cy="108" r="3" fill="#e6fbff" className="gota" />
    </Lienzo>
  );
}

export function CuidadoCercano() {
  const [cx, cy] = [784, 188];
  const marcas = Array.from({ length: 41 }, (_, i) => {
    const giro = ((i * 6.75 - 225) * Math.PI) / 180;
    const punto = (r: number) => `${(cx + Math.cos(giro) * r).toFixed(1)} ${(cy + Math.sin(giro) * r).toFixed(1)}`;
    return { d: `M${punto(i % 5 === 0 ? 70 : 78)}L${punto(87)}`, larga: i % 5 === 0 };
  });
  return (
    <Lienzo id="cuidado" luz="#e0365f">
      <defs>
        <radialGradient id="ptd-esfera" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9ced3" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#ff9db4">
        <circle cx={cx} cy={cy} r="154" opacity="0.18" />
        <circle cx={cx} cy={cy} r="190" strokeDasharray="2 11" opacity="0.4" className="guiones" />
      </g>
      {/* Manguera y fonendoscopio */}
      <g fill="none" strokeLinecap="round">
        <path d="M640 322C560 262 556 120 660 96s132-120 232-100M784 304c0 70 70 108 134 62" stroke="#2a0b14" strokeWidth="15" />
        <path d="M638 316C564 258 562 128 662 101s134-119 230-101M780 306c2 66 70 100 132 58" stroke="#b34a64" strokeWidth="2.5" opacity="0.8" />
      </g>
      {/* Pera de insuflar */}
      <g className="inflar">
        <ellipse cx="930" cy="338" rx="30" ry="52" transform="rotate(34 930 338)" fill="#4a1524" />
        <ellipse cx="918" cy="328" rx="8" ry="28" transform="rotate(34 918 328)" fill="#ff9db4" opacity="0.28" />
      </g>
      <circle cx="905" cy="372" r="11" fill="url(#ptd-metal)" />
      {/* Manómetro */}
      <ellipse cx={cx} cy="322" rx="96" ry="12" fill="#000" opacity="0.45" />
      <circle cx={cx} cy={cy} r="116" fill="url(#ptd-metal)" />
      <circle cx={cx} cy={cy} r="102" fill="#2d1219" />
      <circle cx={cx} cy={cy} r="96" fill="url(#ptd-esfera)" />
      <circle cx={cx} cy={cy} r="62" fill="none" stroke="#c8102e" strokeOpacity="0.18" strokeWidth="1.5" />
      {marcas.map((m) => (
        <path key={m.d} d={m.d} stroke="#2a1218" strokeWidth={m.larga ? 2.4 : 1} />
      ))}
      <g className="aguja" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <path d={`M${cx - 3.5} ${cy + 18}L${cx} ${cy - 74}L${cx + 3.5} ${cy + 18}Z`} fill="#c8102e" />
      </g>
      <circle cx={cx} cy={cy} r="9" fill="url(#ptd-metal)" />
      <path d="M706 142a96 96 0 0 1 96-48c-44 14-72 36-88 72Z" fill="#fff" opacity="0.5" />
      {/* Campana del fonendoscopio */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="640" cy="322" r="46" fill="none" stroke="#ffc9d5" strokeWidth="1.2" className="onda" style={{ animationDelay: `${i * 0.9}s` }} />
      ))}
      <circle cx="640" cy="322" r="46" fill="url(#ptd-metal)" />
      <circle cx="640" cy="322" r="34" fill="#39161f" />
      <circle cx="640" cy="322" r="27" fill="url(#ptd-metal)" opacity="0.9" />
      <circle cx="640" cy="322" r="9" fill="#5b666f" />
      <Senal color="#ff9db4" d="M470 412h116l10-7 9 7h20l8-26 13 46 9-32 7 12h104l10-7 9 7h20l8-26 13 46 9-32 7 12h151" />
    </Lienzo>
  );
}
