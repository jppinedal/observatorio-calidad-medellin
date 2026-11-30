"use client";

import { useState } from "react";

import { Barras } from "@/componentes/graficas/Barras";
import { SERIE } from "@/componentes/graficas/Series";
import { textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { numero } from "@/lib/formato";
import type { Fila } from "@/lib/tipos";

import { Choque, Interrogacion, Latido, type PropsIcono } from "./Iconos";
import { Pictograma } from "./Pictograma";

const POR_FIGURA = 1000;
const ICONOS: Record<string, (props: PropsIcono) => React.ReactNode> = {
  "Accidente de tránsito": Choque,
  "Emergencia médica": Latido,
};

/** Atención en el sitio del evento de un año: qué pasó y cómo terminó. */
export function Prehospitalaria({ filas }: { filas: Fila[] }) {
  const de = (indicador: string, anio: string) =>
    filas
      .filter((f) => f.indicador_id === indicador && f.periodo === anio)
      .sort((a, b) => (b.valor ?? 0) - (a.valor ?? 0));
  const anios = [...new Set(filas.filter((f) => f.indicador_id === "aph_registros").map((f) => f.periodo))]
    .sort()
    .reverse();
  const [anio, setAnio] = useState(anios[0]);
  const total = de("aph_registros", anio)[0];
  const meses = de("aph_meses_con_datos", anio)[0]?.valor ?? 0;
  const finales = de("aph_registros_finalizacion", anio);

  return (
    <div className="space-y-4">
      <Selector
        etiqueta="Año de atención en el sitio"
        valor={anio}
        alCambiar={setAnio}
        opciones={anios.map((a) => ({ valor: a, texto: a }))}
      />
      <div aria-live="polite" className="tono-sirena space-y-6 rounded-2xl p-5 sm:p-8">
        <p>
          <span className="cifra block text-5xl sm:text-7xl">{textoCifra(total)}</span>
          <span className="tenue mt-2 block text-sm">
            atenciones registradas en {anio}, con {numero(meses)} meses de datos
          </span>
        </p>
        <ul className="grid gap-4 md:grid-cols-2">
          {de("aph_registros_naturaleza", anio).map((f) => {
            const Icono = ICONOS[f.categoria ?? ""] ?? Interrogacion;
            return (
              <li key={f.categoria} className="space-y-3 rounded-xl bg-black/25 p-4">
                <p className="flex items-center gap-3">
                  <Icono className="size-9" />
                  <span>
                    <span className="cifra block text-3xl">{textoCifra(f)}</span>
                    <span className="text-sm font-semibold">{f.categoria}</span>
                  </span>
                </p>
                {f.valor !== null && (
                  <Pictograma
                    cantidad={f.valor}
                    porFigura={POR_FIGURA}
                    Icono={Icono}
                    tamano="size-5"
                    descripcion={`${textoCifra(f)} registros de ${f.categoria}`}
                  />
                )}
              </li>
            );
          })}
        </ul>
        <p className="tenue text-xs">Cada figura representa {numero(POR_FIGURA)} registros.</p>
      </div>
      {finales.length > 0 ? (
        <Barras
          titulo={`Cómo terminó la atención, ${anio}`}
          unidad="Registros de atención prehospitalaria"
          series={[SERIE.medellin]}
          grupos={finales.map((f) => ({
            clave: f.categoria as string,
            etiqueta: f.categoria as string,
            valores: [{ serie: SERIE.medellin, valor: f.valor, texto: textoCifra(f) }],
          }))}
        />
      ) : (
        <p className="text-sm text-suave">Ese año no trae la forma en que terminó la atención.</p>
      )}
    </div>
  );
}
