"use client";

import { Advertencia, Cifra, Insignia } from "@/componentes/ui/Bloques";
import { Tabla } from "@/componentes/ui/Tabla";
import { numero, periodo as textoPeriodo } from "@/lib/formato";
import { datosDeLineas, reportesExcluidos, serieComparada, TERRITORIOS, type Punto } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { GraficaLineas } from "./GraficaLineas";
import { SERIES_TERRITORIOS } from "./Series";

export function TablaDeSerie({
  titulo,
  puntos,
  tituloVisible = false,
}: {
  titulo: string;
  puntos: Punto[];
  tituloVisible?: boolean;
}) {
  const presentes = TERRITORIOS.filter((t) => puntos.some((p) => p.celdas[t.clave]));
  const conExcluidos = puntos.some((p) => reportesExcluidos(p.celdas).length > 0);
  return (
    <Tabla
      titulo={titulo}
      tituloVisible={tituloVisible}
      columnas={[
        { titulo: "Periodo" },
        ...presentes.map((t) => ({ titulo: t.nombre, numerica: true })),
        ...(conExcluidos ? [{ titulo: "Reportes excluidos" }] : []),
      ]}
      filas={[...puntos].reverse().map((p) => ({
        clave: p.periodo,
        celdas: [
          <span key="p">
            {textoPeriodo(p.periodo)} {p.preliminar && <Insignia>preliminar</Insignia>}
          </span>,
          ...presentes.map((t) => <Cifra key={t.clave} fila={p.celdas[t.clave]} conUnidad={false} />),
          ...(conExcluidos
            ? [
                reportesExcluidos(p.celdas)
                  .map((e) => `${e.nombre} ${numero(e.reportes)}`)
                  .join(", ") || "Ninguno",
              ]
            : []),
        ],
      }))}
    />
  );
}

/** Serie de un indicador para los tres territorios: gráfica y tabla equivalente. */
export function SerieIndicador({ ficha, filas, titulo }: { ficha: Ficha; filas: Fila[]; titulo?: string }) {
  const puntos = serieComparada(filas, ficha.id, ficha.quiebre_serie?.desde);
  if (puntos.length === 0) return <p>No hay datos publicados para este indicador.</p>;
  const datos = datosDeLineas(puntos, textoPeriodo);
  const trasQuiebre = ficha.quiebre_serie ? puntos.find((p) => p.despuesDelQuiebre) : undefined;
  const hayQuiebre = Boolean(trasQuiebre) && puntos.some((p) => !p.despuesDelQuiebre);
  const presentes = SERIES_TERRITORIOS.filter((s) =>
    puntos.some((p) => p.celdas[s.clave as keyof Punto["celdas"]]),
  );
  const nombre = titulo ?? ficha.nombre;

  return (
    <div className="space-y-3">
      {hayQuiebre && ficha.quiebre_serie && (
        <Advertencia titulo={`Cambio de serie en ${ficha.quiebre_serie.desde.slice(0, 4)}`}>
          {ficha.quiebre_serie.nota}
        </Advertencia>
      )}
      <GraficaLineas
        titulo={nombre}
        datos={datos}
        series={presentes}
        unidad={ficha.unidad}
        etiquetaQuiebre={hayQuiebre && trasQuiebre ? textoPeriodo(trasQuiebre.periodo) : undefined}
      />
      <details className="rounded-lg border border-borde bg-superficie p-3">
        <summary className="cursor-pointer font-semibold">Ver la tabla de datos</summary>
        <div className="mt-2 max-h-96 overflow-y-auto">
          <TablaDeSerie titulo={`Datos de ${nombre} (${ficha.unidad})`} puntos={puntos} />
        </div>
      </details>
    </div>
  );
}
