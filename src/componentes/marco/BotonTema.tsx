"use client";

import { useSyncExternalStore } from "react";

function suscribir(avisar: () => void) {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observador.disconnect();
}

const esOscuro = () => document.documentElement.classList.contains("dark");

export function BotonTema() {
  const oscuro = useSyncExternalStore(suscribir, esOscuro, () => false);

  function alternar() {
    const nuevo = !esOscuro();
    document.documentElement.classList.toggle("dark", nuevo);
    document.documentElement.style.colorScheme = nuevo ? "dark" : "light";
    try {
      localStorage.setItem("tema", nuevo ? "oscuro" : "claro");
    } catch {
      // Sin almacenamiento (modo privado): el tema dura lo que dure la página.
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={oscuro}
      className="inline-flex min-h-9 items-center gap-2 rounded-md border border-borde bg-superficie px-3 text-sm hover:bg-realce"
    >
      <span aria-hidden="true">{oscuro ? "●" : "○"}</span>
      Modo oscuro
    </button>
  );
}
