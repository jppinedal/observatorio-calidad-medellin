import type { Metadata } from "next";

import { Explorador } from "@/componentes/seguridad/Explorador";
import { TituloPagina } from "@/componentes/ui/Bloques";
import { GRUPOS_SEGURIDAD } from "@/lib/secciones";
import { compactoDeDimension, fichas } from "@/lib/servidor";

export const metadata: Metadata = { title: "Seguridad y efectividad" };

export default function Seguridad() {
  return (
    <>
      <TituloPagina rotulo="Seguridad" antetitulo="Resolución 256 de 2016" titulo="Seguridad y efectividad">
        <p>
          Reingresos, caídas, eventos adversos, cesáreas, cancelación de cirugías, espera en
          urgencias y oportunidad de citas, según lo que reportan las instituciones.
        </p>
      </TituloPagina>
      <Explorador
        grupos={GRUPOS_SEGURIDAD}
        fichas={fichas(GRUPOS_SEGURIDAD.flatMap((g) => g.indicadores))}
        datos={compactoDeDimension("seguridad_efectividad")}
      />
    </>
  );
}
