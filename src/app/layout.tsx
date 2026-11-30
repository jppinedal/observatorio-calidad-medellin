import type { Metadata } from "next";

// Fuentes libres (OFL) servidas por el propio sitio.
import "@fontsource-variable/lexend";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/grenze-gotisch";
import "./globals.css";

import { AvisoGlobal } from "@/componentes/marco/AvisoGlobal";
import { Encabezado } from "@/componentes/marco/Encabezado";
import { Pie } from "@/componentes/marco/Pie";
import { ScriptEnLinea } from "@/componentes/marco/ScriptEnLinea";

export const metadata: Metadata = {
  title: {
    default: "Observatorio de calidad hospitalaria · Medellín",
    template: "%s · Observatorio de calidad hospitalaria de Medellín",
  },
  description:
    "Indicadores de calidad de la atención hospitalaria en Medellín, comparados con Antioquia y Colombia, con datos abiertos oficiales.",
};

// Aplica el tema guardado, o el del sistema, antes del primer pintado.
const TEMA = `try{var t=localStorage.getItem("tema");var o=t?t==="oscuro":matchMedia("(prefers-color-scheme: dark)").matches;var e=document.documentElement;e.classList.toggle("dark",o);e.style.colorScheme=o?"dark":"light"}catch(_){}`;

export default function Plantilla({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" suppressHydrationWarning>
      <head>
        <ScriptEnLinea html={TEMA} />
      </head>
      <body className="min-h-screen bg-fondo text-texto antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[2000] focus:rounded-md focus:bg-superficie focus:px-3 focus:py-2"
        >
          Saltar al contenido
        </a>
        <Encabezado />
        <AvisoGlobal />
        <main id="contenido" tabIndex={-1} className="numeradas mx-auto w-full max-w-6xl px-4 py-5 sm:py-8">
          {children}
        </main>
        <Pie />
      </body>
    </html>
  );
}
