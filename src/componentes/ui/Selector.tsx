"use client";

import { useId } from "react";

export interface Opcion {
  valor: string;
  texto: string;
}

export function Selector({
  etiqueta,
  valor,
  alCambiar,
  opciones,
  grupos,
}: {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  opciones?: Opcion[];
  grupos?: { titulo: string; opciones: Opcion[] }[];
}) {
  const id = useId();
  const pintar = (lista: Opcion[]) =>
    lista.map((o) => (
      <option key={o.valor} value={o.valor}>
        {o.texto}
      </option>
    ));
  return (
    <div className="flex max-w-full flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {etiqueta}
      </label>
      <select
        id={id}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        className="min-h-10 w-full max-w-xl rounded-md border border-borde bg-superficie px-2 text-texto"
      >
        {grupos?.map((g) => (
          <optgroup key={g.titulo} label={g.titulo}>
            {pintar(g.opciones)}
          </optgroup>
        ))}
        {opciones && pintar(opciones)}
      </select>
    </div>
  );
}
