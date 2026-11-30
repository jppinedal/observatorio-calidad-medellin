import type { Metadata } from "next";

import { Buscador } from "@/componentes/buscador/Buscador";
import type { Referencia } from "@/componentes/buscador/FichaDeSede";
import { NoDisponible, TituloPagina } from "@/componentes/ui/Bloques";
import { INDICADORES_SEDE } from "@/lib/secciones";
import { esTotal } from "@/lib/series";
import { fichas, filasDeIndicadores, noDisponible } from "@/lib/servidor";

export const metadata: Metadata = { title: "Buscador de IPS" };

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

  return (
    <>
      <TituloPagina rotulo="Buscar" antetitulo="Registro de prestadores" titulo="Buscador de IPS">
        <p>
          Sedes de instituciones prestadoras de salud y de transporte especial de pacientes
          habilitadas en Medellín. No incluye profesionales independientes.
        </p>
      </TituloPagina>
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
