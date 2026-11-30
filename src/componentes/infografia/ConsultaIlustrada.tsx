/** Una profesional de la salud señala cinco caritas: ilustración propia, decorativa. */

import { Carita, type Animo } from "./Carita";

const CARITAS: { animo: Animo; x: number; y: number }[] = [
  { animo: "muy-bueno", x: 196, y: 268 },
  { animo: "bueno", x: 304, y: 256 },
  { animo: "neutro", x: 410, y: 250 },
  { animo: "malo", x: 516, y: 256 },
  { animo: "muy-malo", x: 622, y: 268 },
];

/** Índice, nudillos y pulgar. */
const DEDOS = [
  { d: "M220 362 204 303", grosor: 17 },
  { d: "M238 358 244 340", grosor: 16 },
  { d: "M246 372 262 360", grosor: 15 },
  { d: "M214 384 190 366", grosor: 18 },
];

const BORDE = "#c3ccd4";
const PIEL = "#c98d68";

export function ConsultaIlustrada({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 520" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className={className}>
      {/* Manchas de luz */}
      <g fill="#8fa3b3" opacity="0.16">
        <circle cx="660" cy="110" r="90" />
        <circle cx="130" cy="140" r="56" />
        <circle cx="720" cy="430" r="64" />
      </g>

      {/* Cuello, mentón y sonrisa; el rostro queda cortado arriba */}
      <path d="M366 96h80v92l-40 36-40-36Z" fill="#b87c5a" />
      <path d="M336-10h140v62c0 52-34 92-70 92s-70-40-70-92Z" fill={PIEL} />
      <path d="M382 94q24 20 48 0" fill="none" stroke="#7c4434" strokeWidth="6" strokeLinecap="round" />
      <path d="M406 28q-8 28 4 36" fill="none" stroke="#a86a4a" strokeWidth="4" strokeLinecap="round" />
      <path d="M336-10c-6 46-2 70 6 92-24-14-34-56-30-92ZM476-10c6 46 2 70-6 92 24-14 34-56 30-92Z" fill="#2c201c" />

      {/* Camisa */}
      <path d="M340 170 406 214l66-44 24 110-180 6Z" fill="#8fc3d6" />

      {/* Bata */}
      <path d="M356 162c-60 16-118 34-138 74-22 46-30 190-34 300h446c-4-110-12-254-34-300-20-40-80-58-140-74l-50 190Z" fill="#fdfeff" stroke={BORDE} strokeWidth="3" />
      <path d="M356 162 330 232l30 18-18 20 64 82ZM456 162l26 70-30 18 18 20-64 82Z" fill="#eef2f5" stroke={BORDE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M406 352v184" stroke={BORDE} strokeWidth="3" />
      <g fill="#cfd8df">
        <circle cx="390" cy="402" r="7" />
        <circle cx="390" cy="462" r="7" />
      </g>
      <path d="M500 392h82v54h-82Z" fill="none" stroke={BORDE} strokeWidth="3" />
      <path d="M520 392v-30M538 392v-22" stroke="#2f6f9f" strokeWidth="7" strokeLinecap="round" />

      {/* Fonendoscopio */}
      <g fill="none" stroke="#3a2430" strokeWidth="11" strokeLinecap="round">
        <path d="M362 156c-30 40-44 90-34 130 6 26 28 30 36 6" />
        <path d="M452 156c34 44 50 100 44 160-4 34-18 50-34 62" />
      </g>
      <circle cx="458" cy="384" r="21" fill="#c9d2d9" stroke="#59636b" strokeWidth="6" />

      {/* Las cinco caritas */}
      {CARITAS.map(({ animo, x, y }) => (
        <g key={animo}>
          <ellipse cx={x} cy={y + 62} rx="34" ry="6" fill="#000" opacity="0.14" />
          <circle cx={x} cy={y} r="51" fill="#fff" />
          <Carita animo={animo} x={x - 48} y={y - 48} width="96" height="96" className="" />
        </g>
      ))}

      {/* Brazo y mano delante: el índice toca la primera carita */}
      <path d="M232 238c-48 50-86 132-80 178 8 44 62 52 96 18l-14-62-34 10c4-34 32-74 70-98Z" fill="#fdfeff" stroke={BORDE} strokeWidth="3" strokeLinejoin="round" />
      {DEDOS.map(({ d, grosor }) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="#a86a4a" strokeWidth={grosor + 5} />
          <path d={d} stroke={PIEL} strokeWidth={grosor} />
        </g>
      ))}
      <circle cx="226" cy="368" r="25" fill={PIEL} />
      <path d="M232 352q16 2 18 14M236 368q14 2 15 13" fill="none" stroke="#a86a4a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
