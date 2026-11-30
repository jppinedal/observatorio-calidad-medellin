"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { SerieIndicador } from "@/componentes/graficas/SerieIndicador";
import { Cifra, Semaforo } from "@/componentes/ui/Bloques";
import { Comparacion } from "@/componentes/ui/Comparacion";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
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
  const comparacion = comparacionReciente(filas, elegido);
  const reportantes = comparacion?.medellin?.n_reportantes;

  return (
    <>
      <Selector
        etiqueta="Indicador"
        valor={elegido}
        alCambiar={elegir}
        grupos={grupos.map((g) => ({
          titulo: g.titulo,
          opciones: g.indicadores.map((id) => ({ valor: id, texto: fichas[id].nombre })),
        }))}
      />

      <section aria-labelledby="detalle-titulo" className="mt-6 space-y-4">
        <h2 id="detalle-titulo" ref={detalle} tabIndex={-1} className="text-xl font-semibold">
          {ficha.nombre}
        </h2>
        <p className="max-w-3xl text-sm text-suave">{ficha.definicion}</p>
        <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
          <div className="space-y-3">
            <Comparacion ficha={ficha} filas={filas} titulo="Cifra más reciente" />
            {reportantes != null && (
              <p className="text-sm text-suave">
                La cifra de Medellín usa los reportes de {numero(reportantes)} prestadores.
              </p>
            )}
            <FichaIndicador ficha={ficha} />
          </div>
          <div className="min-w-0">
            <SerieIndicador ficha={ficha} filas={filas} />
          </div>
        </div>
      </section>

      <section aria-labelledby="resumen-titulo" className="mt-10">
        <h2 id="resumen-titulo" className="mb-3 text-xl font-semibold">
          Resumen de todos los indicadores
        </h2>
        {grupos.map((grupo) => (
          <div key={grupo.titulo} className="mb-6">
            <Tabla
              titulo={grupo.titulo}
              columnas={[
                { titulo: "Indicador" },
                { titulo: "Medellín", numerica: true },
                { titulo: "Antioquia", numerica: true },
                { titulo: "Colombia", numerica: true },
                { titulo: "Frente al país" },
                { titulo: "Corte" },
              ]}
              filas={grupo.indicadores.map((id) => {
                const c = comparacionReciente(filas, id);
                const unidad = unidadVisible(fichas[id].unidad);
                return {
                  clave: id,
                  celdas: [
                    <button
                      key="n"
                      type="button"
                      onClick={() => elegir(id, true)}
                      className="text-left text-acento underline underline-offset-2"
                    >
                      {fichas[id].nombre}
                      {unidad && <span className="block text-xs text-suave no-underline">{unidad}</span>}
                    </button>,
                    <Cifra key="m" fila={c?.medellin} conUnidad={false} />,
                    <Cifra key="a" fila={c?.antioquia} conUnidad={false} />,
                    <Cifra key="c" fila={c?.colombia} conUnidad={false} />,
                    <Semaforo key="s" estado={semaforo(c?.medellin, c?.colombia, fichas[id].sentido)} />,
                    c ? fecha(c.fecha_corte) : "Sin dato",
                  ],
                };
              })}
            />
          </div>
        ))}
      </section>
    </>
  );
}
