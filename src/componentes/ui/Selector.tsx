"use client";

import { useId } from "react";

export interface Opcion {
  valor: string;
  texto: string;
}

/** Elección entre pocas opciones con botones visibles; con muchas, una lista desplegable. */
export function Selector({
  etiqueta,
  valor,
  alCambiar,
  opciones,
}: {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  opciones: Opcion[];
}) {
  const id = useId();
  if (opciones.length > 6) {
    return (
      <div className="flex max-w-full flex-col gap-1">
        <label htmlFor={id} className="antetitulo text-suave">
          {etiqueta}
        </label>
        <select
          id={id}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          className="pildora w-full max-w-xs appearance-auto"
        >
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      </div>
    );
  }
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-1.5">
      <span id={id} className="antetitulo text-suave">
        {etiqueta}
      </span>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <button
            key={o.valor}
            type="button"
            aria-pressed={o.valor === valor}
            onClick={() => alCambiar(o.valor)}
            className="pildora"
          >
            {o.texto}
          </button>
        ))}
      </div>
    </div>
  );
}
