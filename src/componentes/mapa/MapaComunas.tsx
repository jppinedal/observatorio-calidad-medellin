"use client";

import "leaflet/dist/leaflet.css";

import type { Map as Mapa, Polygon } from "leaflet";
import { useEffect, useRef, useState } from "react";

import type { Comunas } from "@/lib/servidor";

export interface ValorComuna {
  clase: number | null;
  texto: string;
}

/**
 * Mapa de coropletas sin mapa base: solo los polígonos oficiales. Cada comuna se puede
 * elegir con el puntero o el teclado y la página ofrece la misma información en una tabla.
 */
export function MapaComunas({
  geojson,
  valores,
  titulo,
  elegida,
  alElegir,
}: {
  geojson: Comunas;
  valores: Record<string, ValorComuna>;
  titulo: string;
  elegida: string;
  alElegir: (territorio: string) => void;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const figuras = useRef(new Map<string, Element>());
  const elegir = useRef(alElegir);
  const [dibujos, setDibujos] = useState(0);

  useEffect(() => {
    elegir.current = alElegir;
  }, [alElegir]);

  useEffect(() => {
    let mapa: Mapa | undefined;
    let observador: ResizeObserver | undefined;
    let cancelado = false;
    const registro = figuras.current;

    void (async () => {
      const modulo = await import("leaflet");
      const L = modulo.default ?? modulo;
      if (cancelado || !contenedor.current) return;
      mapa = L.map(contenedor.current, { attributionControl: false, scrollWheelZoom: false, zoomSnap: 0.25 });

      const descripcion = (codigo: string, nombre: string) =>
        `${nombre}: ${valores[codigo]?.texto ?? "sin dato"}`;

      const capa = L.geoJSON(geojson, {
        style: (elemento) => {
          const clase = valores[elemento?.properties.territorio_cod]?.clase;
          return { className: `comuna ${clase === null || clase === undefined ? "sin-dato" : `clase-${clase}`}` };
        },
      }).addTo(mapa);
      mapa.fitBounds(capa.getBounds(), { padding: [8, 8] });

      registro.clear();
      capa.eachLayer((figura) => {
        const trazo = figura as Polygon & { feature?: Comunas["features"][number] };
        const propiedades = trazo.feature?.properties;
        const elemento = trazo.getElement();
        if (!propiedades || !elemento) return;
        const texto = descripcion(propiedades.territorio_cod, propiedades.nombre);
        const etiqueta = document.createElement("span");
        etiqueta.textContent = texto; // el nombre viene de la fuente: nunca como HTML
        trazo.bindTooltip(etiqueta, { sticky: true });
        elemento.setAttribute("tabindex", "0");
        elemento.setAttribute("role", "button");
        elemento.setAttribute("aria-label", texto);
        elemento.addEventListener("focus", () => trazo.openTooltip(trazo.getBounds().getCenter()));
        elemento.addEventListener("blur", () => trazo.closeTooltip());
        elemento.addEventListener("click", () => elegir.current(propiedades.territorio_cod));
        elemento.addEventListener("keydown", (evento) => {
          const tecla = (evento as KeyboardEvent).key;
          if (tecla !== "Enter" && tecla !== " ") return;
          evento.preventDefault();
          elegir.current(propiedades.territorio_cod);
        });
        registro.set(propiedades.territorio_cod, elemento);
      });
      setDibujos((n) => n + 1);

      observador = new ResizeObserver(() => mapa?.invalidateSize());
      observador.observe(contenedor.current);
    })();

    return () => {
      cancelado = true;
      observador?.disconnect();
      mapa?.remove();
      registro.clear();
    };
  }, [geojson, valores]);

  // Marca la comuna elegida sin volver a dibujar el mapa.
  useEffect(() => {
    for (const [codigo, elemento] of figuras.current) {
      elemento.classList.toggle("elegida", codigo === elegida);
      elemento.setAttribute("aria-pressed", String(codigo === elegida));
    }
  }, [elegida, dibujos]);

  return <div ref={contenedor} role="group" aria-label={titulo} className="mapa-comunas z-0 h-[480px] w-full rounded-2xl border border-borde" />;
}
