/** Piezas del motivo de mortalidad: lápida, silueta encapuchada, pasto y hoja de calendario. */

const MESES = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO",
  "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];

export function Pasto({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true" className={`block h-6 w-full ${className}`}>
      <path
        fill="currentColor"
        d="M0 30V22l6-10 3 9 7-18 4 17 8-12 3 11 9-16 2 17 10-9 4 10 7-21 5 20 9-11 3 9 8-15 5 16 6-7 5 8 8-19 3 18 11-13 3 12 7-9 4 10 9-22 4 20 8-8 5 9 7-16 4 15 10-10 3 11 8-18 5 17 7-12 4 11 9-7 3 8 8-20 4 19 9-10 5 9 6-14 5 15 7-9 3 10V30Z"
      />
    </svg>
  );
}

export function Lapida({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col ${className}`}>
      <div className="tono-piedra lapida flex-1 px-6 pb-6 pt-14 text-center">{children}</div>
      <Pasto className="-mt-4 text-[#0d0b10]" />
    </div>
  );
}

/** Figura encapuchada con guadaña, dibujada como silueta. Decorativa. */
export function Parca({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 300" aria-hidden="true" className={className}>
      {/* Manto */}
      <path
        d="M112 62c-30 4-48 30-50 62-2 26-12 44-20 70-9 30-12 64-18 98 14-8 24-6 34 4 8-12 18-14 30-2 8-14 20-14 32-2 10-14 22-14 34-4 8-10 18-12 32-6-8-38-8-72-18-104-8-26-16-40-18-66-3-32-24-52-58-50Z"
        fill="#17101d"
      />
      {/* Capucha y vacío del rostro */}
      <path d="M113 58c-27 2-42 25-40 56 1 17 13 33 38 36 28 2 46-17 45-42-1-30-18-52-43-50Z" fill="#241830" />
      <path d="M112 82c-15 1-23 15-22 33 1 15 9 25 22 26 15 0 25-11 25-28 0-19-11-32-25-31Z" fill="#07050a" />
      <path d="M130 62c10-8 24-8 30 2-12-2-20 2-26 8Z" fill="#241830" />
      {/* Pliegues */}
      <path
        d="M86 160c-4 40-14 80-24 116M112 168c4 40 0 78-6 116M138 176c10 30 12 64 22 96"
        stroke="#36203f"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {/* Asta, hoja, manga y mano */}
      <path d="M166 24 196 296" stroke="#8a6a4a" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M170 28C132-2 70 4 30 44c46-20 90-14 132 14l10 2Z"
        fill="#d9d5de"
        stroke="#8b8494"
        strokeWidth="2"
      />
      <path d="M126 134c20 0 38 6 56 12l-1 22c-22 4-44-2-60-14Z" fill="#241830" />
      <path
        d="M174 146h13M175 152h13M175 158h13M176 164h11"
        stroke="#d9d5de"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hoja de calendario con la fecha hasta la que llegan unas cifras. */
export function Calendario({ fecha, rotulo }: { fecha: string; rotulo: string }) {
  const [anio, mes, dia] = fecha.slice(0, 10).split("-").map(Number);
  return (
    <div className="flex items-center gap-4">
      <div className="w-24 shrink-0 overflow-hidden rounded-lg bg-white text-center text-[#17131c] shadow-lg">
        <p className="bg-[#8c1228] py-1 text-[0.65rem] font-semibold tracking-wider text-white">{MESES[mes - 1]}</p>
        <p className="cifra py-2 text-4xl">{dia}</p>
        <p className="pb-1.5 text-xs">{anio}</p>
      </div>
      <p className="text-sm">{rotulo}</p>
    </div>
  );
}
