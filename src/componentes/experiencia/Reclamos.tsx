"use client";

import { useState } from "react";

import { Barras } from "@/componentes/graficas/Barras";
import { SERIE, SERIES_TERRITORIOS } from "@/componentes/graficas/Series";
import { Cifra, textoCifra } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import { TablaCruzada } from "@/componentes/ui/TablaCruzada";
import { fecha, numero, oracion, periodo as textoPeriodo } from "@/lib/formato";
import { TERRITORIOS } from "@/lib/series";
import type { Fila } from "@/lib/tipos";

const UNIDAD = "Reclamos por 10.000 afiliados en el semestre";

/** Reclamos ante la Supersalud de un semestre: por EPS y por motivo. */
export function Reclamos({ filas, corteAfiliados }: { filas: Fila[]; corteAfiliados: string }) {
  const semestres = [...new Set(filas.map((f) => f.periodo))].sort().reverse();
  const [semestre, setSemestre] = useState(semestres[0]);

  const del = (indicador: string, territorio?: string) =>
    filas.filter(
      (f) =>
        f.indicador_id === indicador &&
        f.periodo === semestre &&
        (!territorio || f.territorio_cod === territorio),
    );
  const nombreSemestre = textoPeriodo(semestre);

  const tasas = new Map(del("reclamos_por_eps_tasa", "05001").map((f) => [f.eps, f]));
  const porEps = del("reclamos_por_eps", "05001").sort(
    (a, b) =>
      (tasas.get(b.eps)?.valor ?? -1) - (tasas.get(a.eps)?.valor ?? -1) ||
      (b.valor ?? 0) - (a.valor ?? 0),
  );
  const conTasa = porEps.filter((f) => tasas.has(f.eps));

  const macro = del("reclamos_por_macromotivo_tasa");
  const motivo = del("reclamos_por_motivo_tasa");
  const categorias = (lista: Fila[]) => {
    const enMedellin = new Map(
      lista.filter((f) => f.territorio_cod === "05001").map((f) => [f.categoria, f.valor ?? 0]),
    );
    return [...new Set(lista.map((f) => f.categoria as string))].sort(
      (a, b) => (enMedellin.get(b) ?? 0) - (enMedellin.get(a) ?? 0),
    );
  };
  const buscar = (lista: Fila[], categoria: string, territorio: string) =>
    lista.find((f) => f.categoria === categoria && f.territorio_cod === territorio);

  return (
    <div className="space-y-4">
      <Selector
        etiqueta="Semestre de los reclamos"
        valor={semestre}
        alCambiar={setSemestre}
        opciones={semestres.map((s) => ({ valor: s, texto: textoPeriodo(s) }))}
      />

      <h3 className="text-lg font-semibold">Por EPS en Medellín</h3>
      <p className="max-w-3xl text-sm text-suave">
        Cada EPS aparece separada por régimen. La tasa se calcula con los afiliados registrados al{" "}
        {fecha(corteAfiliados)}, una foto posterior al semestre, y no se calcula con menos de 1.000
        afiliados. Una tasa alta indica más reclamos por afiliado, no mide la gravedad.
      </p>
      <Barras
        titulo={`Reclamos por EPS, ${nombreSemestre}`}
        unidad={UNIDAD}
        series={[SERIE.medellin]}
        grupos={conTasa.map((f) => {
          const tasa = tasas.get(f.eps)!;
          return {
            clave: f.eps as string,
            etiqueta: f.eps as string,
            detalle: `${f.valor === null ? "Conteo oculto" : `${numero(f.valor)} reclamos`} · ${numero(tasa.denominador ?? 0)} afiliados`,
            valores: [{ serie: SERIE.medellin, valor: tasa.valor, texto: textoCifra(tasa) }],
          };
        })}
      />
      <details className="rounded-lg border border-borde bg-superficie p-3">
        <summary className="cursor-pointer font-semibold">Ver la tabla de todas las EPS</summary>
        <div className="mt-3">
          <Tabla
            titulo={`Reclamos por EPS en Medellín, ${nombreSemestre}`}
            columnas={[
              { titulo: "EPS y régimen" },
              { titulo: "Reclamos", numerica: true },
              { titulo: "Afiliados", numerica: true },
              { titulo: "Tasa por 10.000", numerica: true },
            ]}
            filas={porEps.map((f) => {
              const tasa = tasas.get(f.eps);
              return {
                clave: f.eps as string,
                celdas: [
                  f.eps,
                  <Cifra key="r" fila={f} conUnidad={false} />,
                  tasa?.denominador != null ? numero(tasa.denominador) : "—",
                  tasa ? <Cifra key="t" fila={tasa} conUnidad={false} /> : "No se calcula",
                ],
              };
            })}
          />
        </div>
      </details>

      <h3 className="pt-4 text-lg font-semibold">Por motivo</h3>
      <Barras
        titulo={`Reclamos por macromotivo, ${nombreSemestre}`}
        unidad={UNIDAD}
        series={SERIES_TERRITORIOS}
        grupos={categorias(macro).map((categoria) => ({
          clave: categoria,
          etiqueta: oracion(categoria),
          valores: SERIES_TERRITORIOS.map((serie) => {
            const codigo = TERRITORIOS.find((t) => t.clave === serie.clave)!.codigo;
            const fila = buscar(macro, categoria, codigo);
            return { serie, valor: fila?.valor ?? null, texto: textoCifra(fila) };
          }),
        }))}
      />
      <details className="rounded-lg border border-borde bg-superficie p-3">
        <summary className="cursor-pointer font-semibold">Ver los motivos en detalle</summary>
        <div className="mt-3 space-y-6">
          <Tabla
            titulo={`${UNIDAD}, por motivo general, ${nombreSemestre}`}
            columnas={[{ titulo: "Motivo" }, ...TERRITORIOS.map((t) => ({ titulo: t.nombre, numerica: true }))]}
            filas={categorias(motivo).map((categoria) => ({
              clave: categoria,
              celdas: [
                oracion(categoria),
                ...TERRITORIOS.map((t) => (
                  <Cifra key={t.clave} fila={buscar(motivo, categoria, t.codigo)} conUnidad={false} />
                )),
              ],
            }))}
          />
          <TablaCruzada
            titulo={`${UNIDAD} en Medellín, por EPS y macromotivo, ${nombreSemestre}`}
            encabezado="EPS y régimen"
            filas={del("reclamos_eps_macromotivo_tasa", "05001").sort((a, b) =>
              (a.eps ?? "").localeCompare(b.eps ?? "", "es"),
            )}
            porFila={(f) => f.eps ?? ""}
            porColumna={(f) => f.categoria ?? ""}
            textoColumna={oracion}
          />
        </div>
      </details>
    </div>
  );
}
