import type { Metadata } from "next";

import { Buscador } from "@/componentes/buscador/Buscador";
import type { Referencia } from "@/componentes/buscador/FichaDeSede";
import { PortadaPlano } from "@/componentes/infografia/PortadaPlano";
import { Corte, NoDisponible, textoCifra } from "@/componentes/ui/Bloques";
import { INDICADORES_SEDE } from "@/lib/secciones";
import { esTotal, ultima } from "@/lib/series";
import { fichas, filasDeIndicadores, noDisponible } from "@/lib/servidor";

export const metadata: Metadata = { title: "Buscador de IPS" };

const SEDES = "reps_sedes_ips";

export default function PaginaBuscador() {
  const referencia: Referencia = {};
  for (const fila of filasDeIndicadores(
    INDICADORES_SEDE,
    "seguridad_efectividad",
    "mortalidad",
    "percepcion_experiencia",
  )) {
    const territorio =
      fila.territorio_cod === "05001" ? "medellin" : fila.territorio_cod === "00" ? "colombia" : null;
    if (!territorio || !esTotal(fila)) continue;
    const periodos = (referencia[fila.indicador_id] ??= {});
    (periodos[fila.periodo] ??= {})[territorio] = { valor: fila.valor, suprimido: fila.suprimido };
  }

  const sedes = ultima(filasDeIndicadores([SEDES], "oferta"), SEDES, "05001");

  return (
    <>
      <PortadaPlano
        titulo="Buscador de IPS"
        destacado={
          sedes && (
            <div className="mt-6 space-y-1">
              <p className="flex flex-wrap items-end gap-x-3">
                <span className="cifra text-6xl sm:text-7xl">{textoCifra({ ...sedes, unidad: "sedes" })}</span>
                <span className="max-w-48 pb-1 text-sm font-semibold">
                  sedes de IPS registradas en Medellín
                </span>
              </p>
              <Corte fila={sedes} />
            </div>
          )
        }
      >
        <p>
          Sedes de instituciones prestadoras de salud y de transporte especial de pacientes
          habilitadas en Medellín. No incluye profesionales independientes.
        </p>
      </PortadaPlano>
      <Buscador
        indicadores={INDICADORES_SEDE}
        fichas={fichas(INDICADORES_SEDE)}
        referencia={referencia}
      />
      <div className="mt-8">
        <NoDisponible dato={noDisponible("reps_servicios")} />
      </div>
    </>
  );
}
