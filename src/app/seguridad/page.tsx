import type { Metadata } from "next";

import { PortadaSala } from "@/componentes/infografia/PortadaSala";
import { Explorador } from "@/componentes/seguridad/Explorador";
import { Corte, textoCifra } from "@/componentes/ui/Bloques";
import { GRUPOS_SEGURIDAD } from "@/lib/secciones";
import { ultima } from "@/lib/series";
import { compactoDeDimension, fichas, filasDeDimension } from "@/lib/servidor";

export const metadata: Metadata = { title: "Seguridad y efectividad" };

const CITA = "res256_p31_cita_medicina_general";

export default function Seguridad() {
  const cita = ultima(filasDeDimension("seguridad_efectividad"), CITA, "05001");
  return (
    <>
      <PortadaSala
        titulo="Seguridad y efectividad"
        destacado={
          cita && (
            <div className="mt-6 space-y-1">
              <p className="flex flex-wrap items-end gap-x-3">
                <span className="cifra text-7xl sm:text-8xl">{textoCifra(cita)}</span>
                <span className="max-w-52 pb-1 text-sm font-semibold">
                  días de espera, en promedio, para una cita de medicina general en Medellín
                </span>
              </p>
              <Corte fila={cita} />
            </div>
          )
        }
      >
        <p>
          Reingresos, caídas, eventos adversos, cesáreas, cancelación de cirugías, espera en
          urgencias y oportunidad de citas, según lo que reportan las instituciones bajo la
          Resolución 256 de 2016.
        </p>
      </PortadaSala>
      <Explorador
        grupos={GRUPOS_SEGURIDAD}
        fichas={fichas(GRUPOS_SEGURIDAD.flatMap((g) => g.indicadores))}
        datos={compactoDeDimension("seguridad_efectividad")}
      />
    </>
  );
}
