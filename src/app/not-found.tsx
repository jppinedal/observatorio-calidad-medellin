import type { Metadata } from "next";
import Link from "next/link";

import { TituloPagina } from "@/componentes/ui/Bloques";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <TituloPagina rotulo="404" titulo="Página no encontrada">
      <p>
        La dirección no corresponde a ninguna página. <Link href="/">Volver al inicio</Link>.
      </p>
    </TituloPagina>
  );
}
