"use client";

/**
 * Portada del inicio. Arriba, el titular sobre cuatro escenas que se relevan; abajo, las cuatro
 * cifras de Medellín, que a la vez son el índice y señalan la escena visible.
 *
 * La barra de avance de la cifra activa marca el ritmo: al terminar su animación pasa a la
 * siguiente. Así pausar o pedir «reducir movimiento» detiene todo sin temporizadores.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Insignia, textoCifra } from "@/componentes/ui/Bloques";
import { fecha, periodo as textoPeriodo } from "@/lib/formato";
import type { ClaveEscena, Escena } from "@/lib/portada";

import { CorazonVivo, CuerpoEnEscaner, CuidadoCercano, MonitorUci } from "./Escenas";

const ARTE: Record<ClaveEscena, { Dibujo: () => React.ReactNode; acento: string }> = {
  seguridad: { Dibujo: CuerpoEnEscaner, acento: "#7fdcff" },
  mortalidad: { Dibujo: CorazonVivo, acento: "#ff8a97" },
  urgencias: { Dibujo: MonitorUci, acento: "#62ecc8" },
  experiencia: { Dibujo: CuidadoCercano, acento: "#ffa9be" },
};

export function PortadaAnimada({
  escenas,
  paginas,
  actualizado,
}: {
  escenas: Escena[];
  paginas: readonly { ruta: string; titulo: string }[];
  /** Fecha de la última actualización, ya escrita. */
  actualizado?: string;
}) {
  const [paso, setPaso] = useState({ activa: 0, anterior: -1, conEfecto: true });
  const [pausada, setPausada] = useState(false);
  const [sostenida, setSostenida] = useState(false);
  const [aLaVista, setALaVista] = useState(true);
  const portada = useRef<HTMLElement>(null);

  // Fuera de la pantalla no se mueve nada.
  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => setALaVista(entrada.isIntersecting));
    if (portada.current) observador.observe(portada.current);
    return () => observador.disconnect();
  }, []);

  if (escenas.length === 0) return null;
  const { activa, anterior, conEfecto } = paso;
  const { acento } = ARTE[escenas[activa].clave];
  const numeroDe = (ruta: string) =>
    String(paginas.findIndex((p) => p.ruta === ruta) + 1).padStart(2, "0");
  const demas = paginas.filter((p) => !escenas.some((e) => e.ruta === p.ruta));

  const ir = (destino: number) =>
    setPaso((p) =>
      destino === p.activa ? p : { activa: destino, anterior: p.activa, conEfecto: !pausada },
    );

  function alternar() {
    setPausada((p) => !p);
    // Al pausar, la escena queda completa y al reanudar no repite su entrada.
    setPaso((p) => ({ ...p, conEfecto: false }));
  }

  /** Señalar una cifra muestra su escena y detiene el relevo mientras tanto. */
  const mirar = (i: number) => ({
    onPointerEnter: () => {
      ir(i);
      setSostenida(true);
    },
    onFocus: () => {
      ir(i);
      setSostenida(true);
    },
    onPointerLeave: () => setSostenida(false),
    onBlur: () => setSostenida(false),
  });

  return (
    <section
      ref={portada}
      aria-label="Presentación del observatorio"
      className={`escenario mb-12 flex overflow-hidden rounded-2xl bg-[#05070b] text-white shadow-[0_30px_70px_-35px_rgb(0_0_0/0.65)] ring-1 ring-white/10 ${pausada || !aLaVista ? "quieto" : ""} ${sostenida ? "sostenido" : ""}`}
      style={{ "--acento-escena": acento } as React.CSSProperties}
    >
      <div aria-hidden="true" className="hidden w-12 shrink-0 items-end justify-center bg-carmin pb-6 sm:flex lg:w-14">
        <span className="rotate-180 text-lg font-semibold uppercase tracking-[0.34em] text-sobre-carmin [writing-mode:vertical-rl]">
          Medellín
        </span>
      </div>

      <div className="min-w-0 flex-1 border-t-4 border-carmin sm:border-t-0">
        <div className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="relative -z-10 h-56 sm:h-72 lg:absolute lg:inset-y-0 lg:left-[48%] lg:right-0 lg:h-auto xl:left-[42%]">
            {[anterior, activa]
              .filter((i) => i >= 0)
              .map((i) => {
                const { Dibujo } = ARTE[escenas[i].clave];
                return (
                  <div
                    key={escenas[i].clave}
                    // Fondo opaco: la escena anterior no debe asomar por los bordes.
                    className={`absolute inset-0 bg-[#05070b] ${i === activa && conEfecto ? "entra" : ""}`}
                    style={{ zIndex: i === activa ? 1 : 0 }}
                  >
                    <Dibujo />
                  </div>
                );
              })}
            {/* El filo de luz acompaña la entrada de cada escena. */}
            {conEfecto && <span key={activa} className="filo absolute inset-y-0 z-[2] w-px bg-[var(--acento-escena)]" />}
            {/* Sombra bajo el texto para que siempre se lea. */}
            <div className="absolute inset-0 z-[3] bg-gradient-to-t from-[#05070b] via-transparent to-transparent lg:bg-[linear-gradient(90deg,#05070b_0%,transparent_30%)]" />
          </div>

          <button
            type="button"
            onClick={alternar}
            aria-label={pausada ? "Reanudar la animación" : "Pausar la animación"}
            title={pausada ? "Reanudar la animación" : "Pausar la animación"}
            className="absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full border border-white/35 bg-black/50 text-xs transition-colors hover:border-white motion-reduce:hidden"
          >
            <span aria-hidden="true">{pausada ? "▶" : "❚❚"}</span>
          </button>

          <div className="relative px-5 pb-8 pt-2 sm:px-8 lg:flex lg:min-h-[25rem] lg:flex-col lg:justify-center lg:px-12 lg:py-9">
            <p className="antetitulo flex items-center gap-3 text-white/75">
              <span aria-hidden="true" className="h-px w-8 shrink-0 bg-[var(--acento-escena)] transition-colors duration-700" />
              Observatorio ciudadano · datos abiertos
            </p>
            <h1 className="titular mt-4 max-w-2xl text-4xl sm:text-5xl lg:text-[2.75rem] xl:text-[3.25rem]">
              La calidad de la atención hospitalaria,{" "}
              <span className="text-[color:var(--acento-escena)] transition-colors duration-700">en cifras</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
              Seguridad, mortalidad, urgencias y experiencia de las personas usuarias en Medellín,
              comparadas con Antioquia y Colombia. Cifras oficiales, cada una con su fecha de corte.
            </p>
            <p className="mt-7 flex flex-wrap gap-3">
              <a
                href="#indicadores-titulo"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#0b0d12] no-underline transition-transform hover:-translate-y-0.5"
              >
                Explorar los indicadores <span aria-hidden="true">↓</span>
              </a>
              <Link
                href="/metodologia/"
                className="inline-flex min-h-11 items-center rounded-full border border-white/40 bg-black/30 px-6 text-sm font-semibold text-white no-underline transition-colors hover:border-white"
              >
                Cómo leer las cifras
              </Link>
            </p>
          </div>
        </div>

        <nav aria-label="Cuatro cifras de Medellín por tema">
          <ul className="grid grid-cols-2 gap-px border-y border-white/10 bg-white/10 lg:grid-cols-4">
            {escenas.map((e, i) => {
              const enEscena = i === activa;
              return (
                <li key={e.clave} className="relative flex min-w-0 bg-[#0b0e14]">
                  {enEscena && (
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-0.5 bg-white/15">
                      <span
                        key={activa}
                        onAnimationEnd={() => ir((activa + 1) % escenas.length)}
                        className="avance block h-full bg-[var(--acento-escena)]"
                      />
                    </span>
                  )}
                  <Link
                    href={e.ruta}
                    {...mirar(i)}
                    className={`group flex w-full flex-col p-3 text-white no-underline transition-colors duration-500 sm:p-5 ${enEscena ? "bg-white/[0.07]" : "hover:bg-white/[0.07]"}`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.06em] sm:tracking-[0.14em]">
                        <span aria-hidden="true" className="mr-1.5 font-light text-white/65 sm:mr-2">
                          {numeroDe(e.ruta)}
                        </span>
                        {e.nombre}
                      </span>
                      <span aria-hidden="true" className="hidden text-white/65 transition-transform group-hover:translate-x-1 sm:inline">
                        →
                      </span>
                    </span>
                    <span
                      className={`cifra mt-3 text-3xl transition-colors sm:text-4xl duration-500 ${enEscena ? "text-[color:var(--acento-escena)]" : ""}`}
                    >
                      {textoCifra(e.fila)}
                    </span>
                    <span className="mt-2 text-xs leading-snug text-white/80">{e.texto}</span>
                    <span className="mt-auto pt-3 text-xs text-white/65">
                      Periodo {textoPeriodo(e.fila.periodo)} · corte {fecha(e.fila.fecha_corte)}{" "}
                      {e.fila.es_preliminar && <Insignia>Cifra preliminar</Insignia>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 bg-[#0b0e14] px-4 py-3 sm:px-5">
          {demas.map((p) => (
            <Link
              key={p.ruta}
              href={p.ruta}
              className="inline-flex min-h-8 items-center text-xs font-semibold uppercase tracking-[0.14em] text-white no-underline hover:underline"
            >
              <span aria-hidden="true" className="mr-2 font-light text-white/65">
                {numeroDe(p.ruta)}
              </span>
              {p.titulo}
            </Link>
          ))}
          {actualizado && <p className="text-xs text-white/65 sm:ml-auto">Datos actualizados el {actualizado}</p>}
        </div>
      </div>
    </section>
  );
}
