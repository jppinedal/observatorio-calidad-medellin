"use client";

import { useState } from "react";

import { Barras } from "@/componentes/graficas/Barras";
import { SERIE, SERIES_TERRITORIOS } from "@/componentes/graficas/Series";
import { Advertencia, Cifra, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import { fecha } from "@/lib/formato";
import { TERRITORIOS } from "@/lib/series";
import type { Fila } from "@/lib/tipos";

const CONTEO = "mortalidad_gran_causa_defunciones";
const TASA = "mortalidad_gran_causa_tasa";

/** Defunciones por grandes causas (lista OPS 6/67) de un año. */
export function Causas({ filas }: { filas: Fila[] }) {
  const anios = [...new Set(filas.map((f) => f.periodo))].sort().reverse();
  const conTasa = new Set(filas.filter((f) => f.indicador_id === TASA).map((f) => f.periodo));
  const [anio, setAnio] = useState(anios.find((a) => conTasa.has(a)) ?? anios[0]);

  const delAnio = filas.filter((f) => f.periodo === anio);
  const hayTasa = conTasa.has(anio);
  const principal = hayTasa ? TASA : CONTEO;
  const buscar = (indicador: string, categoria: string, territorio: string) =>
    delAnio.find(
      (f) => f.indicador_id === indicador && f.categoria === categoria && f.territorio_cod === territorio,
    );
  const causas = [...new Set(delAnio.map((f) => f.categoria as string))].sort(
    (a, b) => (buscar(principal, b, "05001")?.valor ?? 0) - (buscar(principal, a, "05001")?.valor ?? 0),
  );
  const preliminar = delAnio.some((f) => f.es_preliminar);
  const corte = delAnio[0]?.fecha_corte;
  // Sin tasa solo hay conteos: comparar barras de territorios de distinto tamaño engañaría.
  const series = hayTasa ? SERIES_TERRITORIOS : [SERIE.medellin];

  const tabla = (indicador: string, titulo: string) => (
    <Tabla
      titulo={titulo}
      columnas={[{ titulo: "Causa" }, ...TERRITORIOS.map((t) => ({ titulo: t.nombre, numerica: true }))]}
      filas={causas.map((causa) => ({
        clave: causa,
        celdas: [
          causa,
          ...TERRITORIOS.map((t) => (
            <Cifra key={t.clave} fila={buscar(indicador, causa, t.codigo)} conUnidad={false} />
          )),
        ],
      }))}
    />
  );

  return (
    <div className="space-y-3">
      <Selector
        etiqueta="Año"
        valor={anio}
        alCambiar={setAnio}
        opciones={anios.map((a) => ({
          valor: a,
          texto: conTasa.has(a) ? a : `${a} (año parcial, solo conteos)`,
        }))}
      />
      {preliminar && corte && (
        <Advertencia titulo="Cifras preliminares">
          Van hasta el {fecha(corte)} y pueden cambiar. No se calcula tasa para un año parcial.
        </Advertencia>
      )}
      <Barras
        titulo={`Grandes causas de muerte, ${anio}`}
        unidad={
          hayTasa
            ? "Defunciones por 100.000 habitantes (tasa bruta, sin ajuste por edad)"
            : "Defunciones de residentes de Medellín"
        }
        series={series}
        grupos={causas.map((causa) => ({
          clave: causa,
          etiqueta: causa,
          valores: series.map((serie) => {
            const codigo = TERRITORIOS.find((t) => t.clave === serie.clave)!.codigo;
            const fila = buscar(principal, causa, codigo);
            return { serie, valor: fila?.valor ?? null, texto: textoCifra(fila) };
          }),
        }))}
      />
      <details className="rounded-lg border border-borde bg-superficie p-3">
        <summary className="cursor-pointer font-semibold">Ver la tabla de datos</summary>
        <div className="mt-3 space-y-5">
          {hayTasa && tabla(TASA, `Tasa bruta por 100.000 habitantes, ${anio}`)}
          {tabla(CONTEO, `Número de defunciones, ${anio}`)}
        </div>
      </details>
    </div>
  );
}
