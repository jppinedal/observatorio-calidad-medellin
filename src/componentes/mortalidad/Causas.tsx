"use client";

import { useState } from "react";

import { Barras } from "@/componentes/graficas/Barras";
import { SERIE, SERIES_TERRITORIOS } from "@/componentes/graficas/Series";
import { Advertencia, Cifra, textoCifra } from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import { BarrasComparadas } from "@/componentes/visual/BarrasComparadas";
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
  const [pedida, setPedida] = useState("");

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
  const causa = causas.includes(pedida) ? pedida : causas[0];
  const preliminar = delAnio.some((f) => f.es_preliminar);
  const corte = delAnio[0]?.fecha_corte;
  // Sin tasa solo hay conteos: comparar barras de territorios de distinto tamaño engañaría.
  const series = hayTasa ? SERIES_TERRITORIOS : [SERIE.medellin];

  const tabla = (indicador: string, titulo: string) => (
    <Tabla
      titulo={titulo}
      columnas={[{ titulo: "Causa" }, ...TERRITORIOS.map((t) => ({ titulo: t.nombre, numerica: true }))]}
      filas={causas.map((c) => ({
        clave: c,
        celdas: [
          c,
          ...TERRITORIOS.map((t) => (
            <Cifra key={t.clave} fila={buscar(indicador, c, t.codigo)} conUnidad={false} />
          )),
        ],
      }))}
    />
  );
  const deMedellin = buscar(CONTEO, causa, "05001");

  return (
    <div className="space-y-4">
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
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <Barras
          titulo={`Grandes causas de muerte, ${anio}`}
          unidad={
            hayTasa
              ? "Defunciones por 100.000 habitantes (tasa bruta, sin ajuste por edad). Elija una causa."
              : "Defunciones de residentes de Medellín. Elija una causa."
          }
          series={series}
          elegido={causa}
          alElegir={setPedida}
          grupos={causas.map((c) => ({
            clave: c,
            etiqueta: c,
            valores: series.map((serie) => {
              const codigo = TERRITORIOS.find((t) => t.clave === serie.clave)!.codigo;
              const fila = buscar(principal, c, codigo);
              return { serie, valor: fila?.valor ?? null, texto: textoCifra(fila) };
            }),
          }))}
        />
        <div aria-live="polite" className="tono-tinta space-y-4 rounded-2xl p-5 lg:sticky lg:top-36">
          <p className="antetitulo tenue">Causa elegida · {anio}</p>
          <p className="text-lg font-semibold leading-snug">{causa}</p>
          <p>
            <span className="cifra block text-5xl">{textoCifra(deMedellin)}</span>
            <span className="tenue mt-2 block text-xs">defunciones de residentes de Medellín</span>
          </p>
          {hayTasa && (
            <>
              <p className="tenue text-xs">Tasa bruta por 100.000 habitantes:</p>
              <BarrasComparadas
                barras={TERRITORIOS.map((t) => ({
                  nombre: t.nombre,
                  fila: buscar(TASA, causa, t.codigo),
                  principal: t.clave === "medellin",
                }))}
              />
            </>
          )}
        </div>
      </div>
      <Desplegable titulo="Ver la tabla de datos">
        <div className="space-y-6">
          {hayTasa && tabla(TASA, `Tasa bruta por 100.000 habitantes, ${anio}`)}
          {tabla(CONTEO, `Número de defunciones, ${anio}`)}
        </div>
      </Desplegable>
    </div>
  );
}
