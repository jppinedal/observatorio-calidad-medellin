"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { SerieIndicador } from "@/componentes/graficas/SerieIndicador";
import { SillaEspera } from "@/componentes/infografia/Iconos";
import { Sillas } from "@/componentes/infografia/Sillas";
import { Cifra, Semaforo } from "@/componentes/ui/Bloques";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Tabla } from "@/componentes/ui/Tabla";
import { Mosaico } from "@/componentes/visual/Mosaico";
import { expandir } from "@/lib/compacto";
import { fecha, numero, unidadVisible } from "@/lib/formato";
import { semaforo } from "@/lib/semaforo";
import { comparacionReciente } from "@/lib/series";
import type { Compacto, Ficha, Fila } from "@/lib/tipos";

export function Explorador({
  grupos,
  fichas,
  datos,
}: {
  grupos: { titulo: string; indicadores: string[] }[];
  fichas: Record<string, Ficha>;
  datos: Compacto;
}) {
  const filas = useMemo(() => expandir<Fila>(datos), [datos]);
  const [elegido, setElegido] = useState(grupos[0].indicadores[0]);
  const detalle = useRef<HTMLHeadingElement>(null);

  // Permite enlazar un indicador: /seguridad/?indicador=...
  useEffect(() => {
    const pedido = new URLSearchParams(window.location.search).get("indicador");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la URL solo existe en el navegador
    if (pedido && fichas[pedido]) setElegido(pedido);
  }, [fichas]);

  function elegir(id: string, enfocar = false) {
    setElegido(id);
    window.history.replaceState(null, "", `?indicador=${id}`);
    if (enfocar) detalle.current?.focus();
  }

  const ficha = fichas[elegido];
  const grupo = grupos.find((g) => g.indicadores.includes(elegido)) ?? grupos[0];
  const reportantes = comparacionReciente(filas, elegido)?.medellin?.n_reportantes;

  return (
    <>
      <div className="space-y-3">
        <div role="group" aria-label="Tema" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {grupos.map((g) => (
            <button
              key={g.titulo}
              type="button"
              aria-pressed={g.titulo === grupo.titulo}
              onClick={() => elegir(g.indicadores[0])}
              className="puesto"
            >
              <SillaEspera className="size-12" />
              {g.titulo}
            </button>
          ))}
        </div>
        {grupo.indicadores.length > 1 && (
          <div role="group" aria-label="Indicador" className="flex flex-wrap gap-2 border-l-4 border-carmin pl-3">
            {grupo.indicadores.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === elegido}
                onClick={() => elegir(id)}
                className="pildora rounded-xl"
              >
                {fichas[id].nombre}
              </button>
            ))}
          </div>
        )}
      </div>

      <section aria-labelledby="detalle-titulo" className="mt-8 space-y-4">
        <div>
          <h2
            id="detalle-titulo"
            ref={detalle}
            tabIndex={-1}
            className="titular text-2xl sm:text-4xl"
          >
            {ficha.nombre}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-suave">{ficha.definicion}</p>
        </div>
        <Sillas key={elegido} ficha={ficha} filas={filas} />
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
          <div className="space-y-3">
            <Mosaico key={elegido} ficha={ficha} filas={filas} tono="tinta" titulo="Cifra más reciente" />
            {reportantes != null && (
              <p className="text-sm text-suave">
                La cifra de Medellín usa los reportes de {numero(reportantes)} prestadores.
              </p>
            )}
            <FichaIndicador ficha={ficha} />
          </div>
          <div className="min-w-0">
            <SerieIndicador key={elegido} ficha={ficha} filas={filas} />
          </div>
        </div>
      </section>

      <section aria-labelledby="resumen-titulo" className="mt-14">
        <h2 id="resumen-titulo" className="border-t-2 border-texto pt-3 text-xl font-bold uppercase tracking-tight sm:text-3xl">
          Resumen de todos los indicadores
        </h2>
        <div className="mt-5 space-y-5">
          {grupos.map((g) => (
            <div key={g.titulo} className="rounded-2xl border border-borde bg-superficie p-4">
              <Tabla
                titulo={g.titulo}
                columnas={[
                  { titulo: "Indicador" },
                  { titulo: "Medellín", numerica: true },
                  { titulo: "Antioquia", numerica: true },
                  { titulo: "Colombia", numerica: true },
                  { titulo: "Frente al país" },
                  { titulo: "Corte" },
                ]}
                filas={g.indicadores.map((id) => {
                  const c = comparacionReciente(filas, id);
                  const unidad = unidadVisible(fichas[id].unidad);
                  return {
                    clave: id,
                    celdas: [
                      <button
                        key="n"
                        type="button"
                        onClick={() => elegir(id, true)}
                        className="text-left font-medium text-acento underline underline-offset-4"
                      >
                        {fichas[id].nombre}
                        {unidad && <span className="block text-xs font-normal text-suave">{unidad}</span>}
                      </button>,
                      <Cifra key="m" fila={c?.medellin} conUnidad={false} />,
                      <Cifra key="a" fila={c?.antioquia} conUnidad={false} />,
                      <Cifra key="c" fila={c?.colombia} conUnidad={false} />,
                      <span key="s" className="whitespace-nowrap">
                        <Semaforo estado={semaforo(c?.medellin, c?.colombia, fichas[id].sentido)} />
                      </span>,
                      <span key="f" className="whitespace-nowrap">
                        {c ? fecha(c.fecha_corte) : "Sin dato"}
                      </span>,
                    ],
                  };
                })}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
