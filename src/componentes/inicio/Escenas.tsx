/**
 * Las cuatro escenas de la portada: monitor de cuidados intensivos, corazón, cuerpo digital y
 * toma de la tensión. Dibujos propios y decorativos: no llevan cifras, rostros ni personas
 * reconocibles. El foco de cada escena está a la derecha, donde no lo tapa el texto.
 */

function Lienzo({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 1000 520" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" className="acercar size-full">
      {children}
    </svg>
  );
}

/** Trazo con una luz que lo recorre. */
function Senal({ d, color, ancho = 2.5, retraso = 0 }: { d: string; color: string; ancho?: number; retraso?: number }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeWidth={ancho} opacity="0.4" />
      <path d={d} strokeWidth={ancho * 2.6} opacity="0.18" pathLength={100} className="rastro" style={{ animationDelay: `${retraso}s` }} />
      <path d={d} strokeWidth={ancho} pathLength={100} className="rastro" style={{ animationDelay: `${retraso}s` }} />
    </g>
  );
}

export function MonitorUci() {
  const tubos = [
    "M928 20C860 40 596 30 600 200S660 420 556 520",
    "M932 70C900 130 968 300 896 366S704 420 690 520",
    "M932 30C990 120 880 90 884 128",
  ];
  return (
    <Lienzo>
      <defs>
        <linearGradient id="ptd-uci" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#02101a" />
          <stop offset="0.7" stopColor="#0a3541" />
          <stop offset="1" stopColor="#04171e" />
        </linearGradient>
      </defs>
      <rect width="1000" height="520" fill="url(#ptd-uci)" />
      {/* Tubos de luz del techo */}
      <g stroke="#c9f8ff" strokeLinecap="round">
        <path d="M486 44 626 86M708 112 776 40" strokeWidth="38" opacity="0.14" />
        <path d="M486 44 626 86M708 112 776 40" strokeWidth="11" />
      </g>
      {/* Equipos al fondo */}
      <g fill="#10353f">
        <rect x="468" y="236" width="126" height="76" rx="10" />
        <rect x="480" y="330" width="104" height="62" rx="10" />
      </g>
      <path d="M482 268h22l6-14 8 24 7-10h56M494 362h76" fill="none" stroke="#43e6a0" strokeWidth="2" opacity="0.55" />
      <circle cx="576" cy="250" r="5" fill="#7dff9e" opacity="0.8" />
      <circle cx="576" cy="266" r="5" fill="#ffd166" opacity="0.8" />
      {/* Cama */}
      <path d="M360 520C430 424 520 410 616 446c76 28 112-24 196 6 46 16 66 40 84 68Z" fill="#0f3c49" />
      <path d="M420 520c50-60 110-70 176-42s118-18 196 14l28 28Z" fill="#175363" />
      {/* Poste */}
      <path d="M930 0v520" stroke="#24505c" strokeWidth="15" />
      {/* Monitor */}
      <circle cx="768" cy="228" r="190" fill="#4fd8ff" opacity="0.06" />
      <rect x="636" y="118" width="276" height="234" rx="22" fill="#496770" />
      <rect x="652" y="136" width="214" height="172" rx="9" fill="#020a0f" />
      <g fill="#8fb4bd">
        <rect x="878" y="204" width="22" height="30" rx="4" />
        <rect x="878" y="244" width="22" height="30" rx="4" />
        <circle cx="890" cy="318" r="12" />
      </g>
      <circle cx="890" cy="152" r="13" fill="#ff5a6e" opacity="0.28" />
      <circle cx="890" cy="152" r="6" fill="#ff5a6e" />
      <circle cx="890" cy="180" r="6" fill="#ffd166" />
      <g fill="#6ec3d6">
        {[668, 700, 732, 764, 796, 828].map((x) => (
          <rect key={x} x={x} y="322" width="24" height="13" rx="3" />
        ))}
      </g>
      <Senal color="#5cf2a6" d="M668 178h22l5-5 5 5h10l5-28 7 46 6-18h24l5-5 5 5h10l5-28 7 46 6-18h30l5-5 5 5h14" />
      <Senal color="#4fd8ff" retraso={-0.7} d="M668 224q10-20 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" />
      <Senal color="#ffd166" retraso={-1.5} d="M668 286h14l8-34 8 34h18l8-34 8 34h18l8-34 8 34h18l8-34 8 34h18l8-34 8 34h6" />
      {/* Sondas con líquido en movimiento */}
      {tubos.map((d, i) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="#cdf3ff" strokeWidth="8" opacity="0.2" />
          <path d={d} stroke="#b9efff" strokeWidth="2.5" className="fluir" style={{ animationDelay: `${-i * 0.4}s` }} />
        </g>
      ))}
      <rect x="586" y="190" width="28" height="62" rx="12" fill="#bfeeff" opacity="0.2" stroke="#d9f7ff" strokeWidth="2" />
      <circle cx="600" cy="202" r="4.5" fill="#e6fbff" className="gota" />
    </Lienzo>
  );
}

export function CorazonVivo() {
  const vasos = [
    "M726 206C672 150 650 80 590 14",
    "M786 128C792 80 826 46 880 4",
    "M862 246C914 226 952 184 1004 176",
    "M872 346C916 372 938 424 1004 446",
    "M696 322C644 352 606 424 516 466",
    "M756 392C744 434 712 478 706 524",
    "M650 112C606 118 570 96 534 108",
    "M916 214C928 160 962 136 970 92",
    "M624 404C600 380 548 392 510 362",
    "M914 400C890 442 900 480 872 520",
  ];
  const motas = [
    [560, 80], [610, 210], [575, 330], [640, 460], [690, 70], [730, 470], [880, 90], [930, 270],
    [900, 470], [975, 350], [530, 180], [820, 40], [660, 380], [955, 130], [840, 480], [595, 140],
  ];
  return (
    <Lienzo>
      <defs>
        <radialGradient id="ptd-halo">
          <stop offset="0" stopColor="#b3182c" stopOpacity="0.75" />
          <stop offset="0.55" stopColor="#5a0a15" stopOpacity="0.4" />
          <stop offset="1" stopColor="#090203" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ptd-musculo" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffd0d4" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ff4d62" stopOpacity="0.45" />
          <stop offset="1" stopColor="#8d0f22" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width="1000" height="520" fill="#080204" />
      <circle cx="766" cy="272" r="360" fill="url(#ptd-halo)" />
      {/* Columna y costillas */}
      <g fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.14" strokeWidth="2">
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={566 + Math.abs(5 - i) * 3} y={-8 + i * 50} width="52" height="36" rx="15" />
        ))}
      </g>
      <g fill="none" stroke="#ffc4c4" strokeOpacity="0.13" strokeWidth="11" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M620 ${40 + i * 62}C730 ${4 + i * 62} 920 ${20 + i * 62} 1004 ${112 + i * 62}M564 ${44 + i * 62}C520 ${24 + i * 62} 470 ${40 + i * 62} 440 ${86 + i * 62}`} />
        ))}
      </g>
      {/* Vasos */}
      {vasos.map((d, i) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="#ff4d62" strokeWidth="13" opacity="0.13" />
          <path d={d} stroke="#ff7a88" strokeWidth="2.4" opacity="0.6" />
          <path d={d} stroke="#ffe1e4" strokeWidth="2.4" className="fluir" style={{ animationDelay: `${-i * 0.3}s` }} />
        </g>
      ))}
      {/* Corazón */}
      <g className="latir">
        <g fill="none" strokeLinecap="round">
          <path d="M744 214C732 140 748 94 794 90s64 30 58 68c-3 18-16 28-18 48" stroke="#ff5a6e" strokeWidth="30" opacity="0.3" />
          <path d="M729 214C714 136 734 76 795 74s83 44 74 90c-4 18-16 26-18 42M760 214c-10-54-4-102 32-106s42 22 42 46c0 18-16 30-16 52" stroke="#ffabb4" strokeWidth="2.5" />
          <path d="M714 212 702 96M738 206 730 98" stroke="#ffabb4" strokeWidth="2.5" opacity="0.8" />
          <path d="M782 214c12-42 44-56 92-44M792 232c16-34 48-44 88-32" stroke="#ffabb4" strokeWidth="2.5" />
        </g>
        <path d="M698 206c-46 40-46 126 12 170 58 45 140 66 176 36 34-30 14-124-24-176-24-32-62-42-90-34-26-20-52-18-74 4Z" fill="url(#ptd-musculo)" stroke="#ffb7bf" strokeWidth="3" />
        <g fill="none" stroke="#ffd9dd" strokeWidth="1.8" opacity="0.55" strokeLinecap="round">
          <path d="M718 236c44 36 66 108 150 160M696 290c46 10 70 52 80 96M796 220c44 38 68 94 76 156M742 262c30-6 54 6 70 28M760 330c24-2 46 10 56 30" />
          <circle cx="796" cy="232" r="17" />
          <circle cx="755" cy="240" r="11" />
        </g>
      </g>
      {motas.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#ffc2c9" opacity="0.7" className="deriva" style={{ animationDelay: `${-i * 0.55}s` }} />
      ))}
    </Lienzo>
  );
}

export function CuerpoDigital() {
  const cian = "#7fe8ff";
  return (
    <Lienzo>
      <defs>
        <linearGradient id="ptd-franja" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fe8ff" stopOpacity="0" />
          <stop offset="1" stopColor="#7fe8ff" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <rect width="1000" height="520" fill="#01060a" />
      <path
        d={`${Array.from({ length: 21 }, (_, i) => `M${i * 50} 0v520`).join("")}${Array.from({ length: 11 }, (_, i) => `M0 ${i * 50}h1000`).join("")}`}
        stroke="#0d2733"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="820" cy="250" r="230" fill="#1aa8d0" opacity="0.08" />
      {/* Plataforma */}
      <g fill="none">
        <ellipse cx="820" cy="478" rx="140" ry="27" fill="#5fe3ff" fillOpacity="0.07" stroke="#2c7f93" strokeWidth="2" />
        <ellipse cx="820" cy="478" rx="108" ry="20" stroke={cian} strokeWidth="3" strokeDasharray="30 16" className="guiones" />
        <ellipse cx="820" cy="478" rx="66" ry="12" stroke={cian} strokeWidth="1.5" strokeDasharray="6 8" className="guiones" />
      </g>
      {/* Silueta translúcida */}
      <g fill="#78dcff" fillOpacity="0.09" stroke={cian} strokeOpacity="0.75" strokeWidth="1.8" strokeLinejoin="round">
        <ellipse cx="820" cy="82" rx="27" ry="33" />
        <path d="M809 112v22h22v-22" />
        <path d="M778 136c22-8 62-8 84 0 24 8 28 36 22 66l-18 60 6 40-12 18h-84l-12-18 6-40-18-60c-6-30 2-58 26-66Z" />
        <path d="M770 142c-26 8-36 38-44 74l-22 66-16 48 12 8 22-48 26-66 18-36M870 142c26 8 36 38 44 74l22 66 16 48-12 8-22-48-26-66-18-36" />
        <path d="m780 320-10 72 2 68-18 16h32l8-16 6-70 16-68M860 320l10 72-2 68 18 16h-32l-8-16-6-70-16-68" />
      </g>
      <g fill="none" stroke={cian} strokeWidth="1.5" opacity="0.65" strokeLinecap="round">
        <path d="M820 134v164" strokeDasharray="7 4" strokeWidth="6" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M815 ${156 + i * 17}c-20-8-40 0-44 18M825 ${156 + i * 17}c20-8 40 0 44 18`} />
        ))}
        <path d="M786 286c2 30 24 34 34 14 10 20 32 16 34-14" />
        <path d="M806 76a6 6 0 1 0 .1 0M834 76a6 6 0 1 0 .1 0M810 98h20" />
      </g>
      <g fill="#dffaff">
        {[[734, 214], [906, 214], [780, 392], [860, 392], [776, 142], [864, 142], [700, 300], [940, 300]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
        ))}
      </g>
      {/* Corazón y vasos */}
      <path d="M829 200c-12 40-24 66-30 104M838 200c10 40 8 76 14 108" fill="none" stroke="#ff4d62" strokeWidth="2.5" opacity="0.8" />
      <g className="latir">
        <circle cx="834" cy="184" r="30" fill="#ff3b52" opacity="0.25" />
        <path d="M834 205c-21-13-28-25-23-36 5-9 17-9 23 0 6-9 18-9 23 0 5 11-2 23-23 36Z" fill="#ff3b52" />
      </g>
      {/* Paneles */}
      <g fill="#082733" fillOpacity="0.7" stroke="#1f6a80" strokeWidth="1.5">
        <rect x="486" y="52" width="188" height="92" rx="8" />
        <rect x="506" y="172" width="168" height="124" rx="8" />
        <rect x="470" y="322" width="204" height="112" rx="8" />
      </g>
      <path d="M674 226 724 192h86" fill="none" stroke={cian} strokeWidth="1.5" strokeDasharray="5 6" className="fluir" />
      <Senal color={cian} d="M498 100h40l6-8 8 8h14l6-30 9 52 7-22h34l6-8 8 8h24" />
      <g fill="#35c8e6">
        {[44, 70, 56, 88, 64, 94, 52, 76, 40].map((alto, i) => (
          <rect key={i} x={520 + i * 16} y={282 - alto} width="9" height={alto} rx="2" className="respirar" style={{ animationDelay: `${-i * 0.27}s` }} />
        ))}
      </g>
      <g fill="none" stroke="#ff6b7d">
        <circle cx="518" cy="378" r="30" strokeWidth="6" strokeDasharray="38 14" className="guiones" />
        <circle cx="518" cy="378" r="16" strokeWidth="2" strokeDasharray="5 6" className="guiones" />
      </g>
      <Senal color="#ff5a6e" retraso={-1.2} d="M562 382h22l6-8 7 8h8l6-28 9 50 7-22h38" />
      {/* Escáner */}
      <g className="rastrear">
        <rect x="672" y="26" width="296" height="40" fill="url(#ptd-franja)" />
        <rect x="672" y="66" width="296" height="3" fill="#bff4ff" />
      </g>
    </Lienzo>
  );
}

export function TomaDeTension() {
  const piel = "#cf946e";
  const sombra = "#a86a4a";
  return (
    <Lienzo>
      <defs>
        <linearGradient id="ptd-cuidado" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a030d" />
          <stop offset="0.65" stopColor="#c0142f" />
          <stop offset="1" stopColor="#7a0a1f" />
        </linearGradient>
      </defs>
      <rect width="1000" height="520" fill="url(#ptd-cuidado)" />
      <g fill="#ff8aa0">
        <circle cx="880" cy="110" r="150" opacity="0.16" />
        <circle cx="560" cy="420" r="110" opacity="0.1" />
      </g>
      {/* Brazo de quien recibe la atención */}
      <path d="M1004 232c-110 0-190 36-250 58s-104 32-150 28c-30-3-52 8-46 28 8 24 58 36 128 34 84-2 184 26 318 36Z" fill={piel} />
      <path d="M572 340c20 8 46 4 66-6M570 356c24 10 52 6 76-4" fill="none" stroke={sombra} strokeWidth="3" strokeLinecap="round" />
      {/* Manguito que se infla */}
      <g className="inflar">
        <path d="m812 238 130-20q22 90 16 190l-136-16q8-76-10-154Z" fill="#ff86a4" />
        <path d="m826 262 106-16M836 372l104 12" stroke="#fff" strokeWidth="3" strokeDasharray="8 7" fill="none" />
        <rect x="868" y="284" width="48" height="40" rx="5" transform="rotate(-6 892 304)" fill="#7c5c68" />
      </g>
      {/* Manómetro, su manguera y la mano que lo sostiene */}
      <path d="M858 392c14 66-26 104-66 76" fill="none" stroke="#1d070d" strokeWidth="10" strokeLinecap="round" />
      <g transform="translate(94 8)">
        <path d="M520 524c20-48 58-68 100-62l40 4c24 4 22 34-4 32l-18-2c26 12 12 34-12 26l-30-8-10 10Z" fill={piel} stroke={sombra} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="648" cy="418" r="58" fill="#fbf4f6" stroke="#2a1218" strokeWidth="9" />
        <path
          d={Array.from({ length: 13 }, (_, i) => {
            const giro = ((i * 22.5 - 225) * Math.PI) / 180;
            const [x, y] = [Math.cos(giro), Math.sin(giro)];
            const punto = (r: number) => `${(648 + x * r).toFixed(1)} ${(418 + y * r).toFixed(1)}`;
            return `M${punto(36)}L${punto(46)}`;
          }).join("")}
          stroke="#2a1218"
          strokeWidth="3"
        />
        <g className="aguja" style={{ transformOrigin: "648px 418px" }}>
          <path d="M648 418V378" stroke="#c8102e" strokeWidth="5" strokeLinecap="round" />
        </g>
        <circle cx="648" cy="418" r="7" fill="#2a1218" />
      </g>
      {/* Fonendoscopio y mano de quien atiende */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="772" cy="304" r="30" fill="none" stroke="#fff" strokeWidth="2.5" className="onda" style={{ animationDelay: `${i * 0.9}s` }} />
      ))}
      <path d="M772 292C812 180 770 60 650-12" fill="none" stroke="#25060e" strokeWidth="15" strokeLinecap="round" />
      <path d="M770 288C806 182 766 66 650-4" fill="none" stroke="#8d2138" strokeWidth="4" strokeLinecap="round" />
      <circle cx="772" cy="304" r="27" fill="#e3e9ee" stroke="#68747d" strokeWidth="7" />
      <circle cx="772" cy="304" r="11" fill="#aeb9c1" />
      <path d="M470 24c102 16 190 100 236 184l-44 36c-54-66-132-128-222-140Z" fill="#f6f8fa" />
      <path d="M470 24c102 16 190 100 236 184" fill="none" stroke="#c6d0d8" strokeWidth="3" />
      <path d="M688 214c34 2 62 28 82 60 10 16-8 28-20 14l-20-22c8 26-12 38-26 18l-14-18c-4 16-24 14-26-4l-4-22Z" fill={piel} stroke={sombra} strokeWidth="3" strokeLinejoin="round" />
      <Senal color="#ffffff" ancho={3} d="M300 492h150l14-9 12 9h28l11-36 18 62 13-44 9 18h128l14-9 12 9h28l11-36 18 62 13-44 9 18h170" />
    </Lienzo>
  );
}
