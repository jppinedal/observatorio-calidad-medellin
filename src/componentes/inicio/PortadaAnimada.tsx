"use client";

/**
 * Portada del inicio: arriba, cuatro escenas que se relevan con transiciones, cada una con una
 * cifra publicada; abajo, el índice de páginas, casi quieto.
 *
 * La barra de avance de la escena activa marca el ritmo: al terminar su animación pasa a la
 * siguiente. Así pausar o pedir «reducir movimiento» detiene todo sin temporizadores.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Corte, textoCifra } from "@/componentes/ui/Bloques";
import type { ClaveEscena, Escena } from "@/lib/portada";

import { CorazonVivo, CuerpoDigital, MonitorUci, TomaDeTension } from "./Escenas";

const ARTE: Record<ClaveEscena, { Dibujo: () => React.ReactNode; efecto: string; acento: string }> = {
  urgencias: { Dibujo: MonitorUci, efecto: "entra-de-lado", acento: "#5cf2d0" },
  mortalidad: { Dibujo: CorazonVivo, efecto: "entra-en-circulo", acento: "#ff8593" },
  seguridad: { Dibujo: CuerpoDigital, efecto: "entra-escaneando", acento: "#7fe8ff" },
  experiencia: { Dibujo: TomaDeTension, efecto: "entra-en-diagonal", acento: "#ffc2cf" },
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
  const escenario = useRef<HTMLDivElement>(null);

  // Fuera de la pantalla no se mueve nada.
  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => setALaVista(entrada.isIntersecting));
    if (escenario.current) observador.observe(escenario.current);
    return () => observador.disconnect();
  }, []);

  if (escenas.length === 0) return null;
  const { activa, anterior, conEfecto } = paso;
  const escena = escenas[activa];
  const { acento } = ARTE[escena.clave];

  const ir = (destino: number) =>
    setPaso((p) =>
      destino === p.activa ? p : { activa: destino, anterior: p.activa, conEfecto: !pausada },
    );

  function alternar() {
    setPausada((p) => !p);
    // Al pausar, la escena queda completa y al reanudar no repite su entrada.
    setPaso((p) => ({ ...p, conEfecto: false }));
  }

  return (
    <section
      aria-label="Presentación del observatorio"
      className="tono-tinta mb-10 flex overflow-hidden rounded-2xl"
      style={{ "--acento-escena": acento } as React.CSSProperties}
    >
      <div aria-hidden="true" className="hidden w-16 shrink-0 items-end justify-center bg-carmin pb-6 sm:flex lg:w-20">
        <span className="rotate-180 text-3xl font-bold uppercase tracking-tight text-sobre-carmin [writing-mode:vertical-rl] lg:text-4xl">
          Medellín
        </span>
      </div>

      <div className="min-w-0 flex-1 border-t-8 border-carmin sm:border-t-0">
        <div
          ref={escenario}
          className={`escenario relative isolate overflow-hidden text-white ${pausada || !aLaVista ? "quieto" : ""} ${sostenida ? "sostenido" : ""}`}
        >
          <div aria-hidden="true" className="relative -z-10 h-52 sm:h-72 md:absolute md:inset-0 md:h-auto">
            {[anterior, activa]
              .filter((i) => i >= 0)
              .map((i) => {
                const { Dibujo, efecto } = ARTE[escenas[i].clave];
                return (
                  <div
                    key={escenas[i].clave}
                    className={`absolute inset-0 ${i === activa && conEfecto ? efecto : ""}`}
                    style={{ zIndex: i === activa ? 1 : 0 }}
                  >
                    <Dibujo />
                  </div>
                );
              })}
            {/* Sombra bajo el texto para que siempre se lea. */}
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#08080a] via-transparent to-transparent md:bg-[linear-gradient(90deg,rgb(5_5_8/0.94)_0%,rgb(5_5_8/0.82)_42%,rgb(5_5_8/0.25)_66%,transparent_82%)]" />
            {conEfecto && (
              <svg
                key={activa}
                viewBox="0 0 600 120"
                preserveAspectRatio="none"
                // Se atenúa sobre el texto para no restarle contraste.
                className="barrido absolute inset-x-0 top-1/3 z-[3] h-1/3 w-full md:[mask-image:linear-gradient(90deg,transparent_25%,black_65%)]"
              >
                <path
                  d="M0 60h190l14-12 12 12h24l16-52 26 98 22-70 14 24h282"
                  fill="none"
                  stroke="var(--acento-escena)"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </div>

          <div className="relative bg-[#08080a] p-5 sm:p-8 md:flex md:min-h-[33rem] md:flex-col md:bg-transparent md:py-6 lg:px-10">
            <p className="antetitulo text-white/75">Observatorio ciudadano · datos abiertos</p>
            <h1 className="titular mt-3 max-w-2xl text-4xl sm:text-5xl lg:text-6xl">
              La calidad de la atención hospitalaria,{" "}
              <span className="text-[color:var(--acento-escena)] transition-colors duration-700">en cifras</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm text-white/85">
              Seguridad, mortalidad, urgencias y experiencia de las personas usuarias en Medellín,
              comparadas con Antioquia y Colombia. Cifras oficiales, cada una con su fecha de corte.
            </p>

            <div
              aria-live={pausada ? "polite" : "off"}
              onPointerEnter={() => setSostenida(true)}
              onPointerLeave={() => setSostenida(false)}
              onFocus={() => setSostenida(true)}
              onBlur={() => setSostenida(false)}
              className="mt-4 min-h-44 max-w-lg md:mt-auto md:min-h-40 md:pt-4"
            >
              <div
                key={activa}
                className={`rounded-2xl border-l-4 border-[color:var(--acento-escena)] bg-black/60 p-4 ${conEfecto ? "sube" : ""}`}
              >
                <p className="antetitulo text-[color:var(--acento-escena)]">{escena.nombre}</p>
                <p className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-1">
                  <span className="cifra text-5xl text-[color:var(--acento-escena)] sm:text-6xl">
                    {textoCifra(escena.fila)}
                  </span>
                  <span className="max-w-60 pb-1 text-sm font-semibold">{escena.texto}</span>
                </p>
                <div className="mt-2 [--tenue:#d6d3dc]">
                  <Corte fila={escena.fila} />
                </div>
                <Link href={escena.ruta} className="mt-2 inline-block text-sm font-semibold">
                  Ver {escena.nombre.toLowerCase()} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={alternar}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/50 bg-black/55 px-4 text-sm font-semibold motion-reduce:hidden"
              >
                <span aria-hidden="true">{pausada ? "▶" : "❚❚"}</span>
                {pausada ? "Reanudar" : "Pausar"}
                <span className="sr-only"> la animación</span>
              </button>
              <div role="group" aria-label="Escena de la portada" className="flex flex-wrap gap-2">
                {escenas.map((e, i) => (
                  <button
                    key={e.clave}
                    type="button"
                    aria-pressed={i === activa}
                    onClick={() => ir(i)}
                    className="relative min-h-10 overflow-hidden rounded-full border border-white/30 bg-black/55 px-4 text-sm transition-colors hover:border-white aria-pressed:border-[color:var(--acento-escena)] aria-pressed:font-semibold"
                  >
                    {e.nombre}
                    {i === activa && (
                      <span
                        key={activa}
                        aria-hidden="true"
                        onAnimationEnd={() => ir((activa + 1) % escenas.length)}
                        className="avance absolute inset-x-0 bottom-0 h-1 bg-[color:var(--acento-escena)]"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* El índice resume el sitio: apenas señala la página de la escena activa. */}
        <div className="p-5 sm:px-8 sm:py-6 lg:px-10">
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {paginas.map((p, i) => {
              const enEscena = p.ruta === escena.ruta;
              return (
                <li
                  key={p.ruta}
                  className={`border-t pt-2 transition-colors duration-700 ${enEscena ? "border-[color:var(--acento-escena)]" : "border-white/25"}`}
                >
                  <Link href={p.ruta} className="group flex items-baseline gap-2 no-underline">
                    <span
                      aria-hidden="true"
                      className={`text-2xl font-extralight transition-colors duration-700 ${enEscena ? "text-[color:var(--acento-escena)]" : "opacity-60"}`}
                    >
                      {String(i + 1).padStart(2, "0")}.
                    </span>
                    <span className="text-base font-bold uppercase tracking-tight group-hover:underline">
                      {p.titulo}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {actualizado && <p className="tenue antetitulo mt-6">Datos actualizados el {actualizado}</p>}
        </div>
      </div>
    </section>
  );
}
