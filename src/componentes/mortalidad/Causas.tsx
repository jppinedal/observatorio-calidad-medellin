"use client";

import { useState } from "react";

import { Barras } from "@/componentes/graficas/Barras";
import { SERIES_TERRITORIOS } from "@/componentes/graficas/Series";
import { Cruz, ICONO_DE_CAUSA, Persona } from "@/componentes/infografia/Iconos";
import { Pictograma } from "@/componentes/infografia/Pictograma";
import { Advertencia, Cifra, textoCifra } from "@/componentes/ui/Bloques";
import { Desplegable } from "@/componentes/ui/Desplegable";
import { Selector } from "@/componentes/ui/Selector";
import { Tabla } from "@/componentes/ui/Tabla";
import { BarrasComparadas } from "@/componentes/visual/BarrasComparadas";
import { fecha, numero } from "@/lib/formato";
import { TERRITORIOS } from "@/lib/series";
import type { Fila } from "@/lib/tipos";

const CONTEO = "mortalidad_gran_causa_defunciones";
const TASA = "mortalidad_gran_causa_tasa";
const POR_FIGURA = 100;

/** Defunciones por grandes causas (lista OPS 6/67) de un año. */
export function Causas({ filas }: { filas: Fila[] }) {
  const anios = [...new Set(filas.map((f) => f.periodo))].sort().reverse();
  const conTasa = new Set(filas.filter((f) => f.indicador_id === TASA).map((f) => f.periodo));
  const [anio, setAnio] = useState(anios.find((a) => conTasa.has(a)) ?? anios[0]);
  const [pedida, setPedida] = useState("");

  const delAnio = filas.filter((f) => f.periodo === anio);
  const hayTasa = conTasa.has(anio);
  const buscar = (indicador: string, categoria: string, territorio: string) =>
    delAnio.find(
      (f) => f.indicador_id === indicador && f.categoria === categoria && f.territorio_cod === territorio,
    );
  // De más a menos muertes de residentes de Medellín.
  const causas = [...new Set(delAnio.map((f) => f.categoria as string))].sort(
    (a, b) => (buscar(CONTEO, b, "05001")?.valor ?? 0) - (buscar(CONTEO, a, "05001")?.valor ?? 0),
  );
  const causa = causas.includes(pedida) ? pedida : causas[0];
  const preliminar = delAnio.some((f) => f.es_preliminar);
  const corte = delAnio[0]?.fecha_corte;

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
  const Icono = ICONO_DE_CAUSA[causa] ?? Cruz;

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

      <div>
        <p className="mb-2 text-sm font-semibold">
          De qué murieron los residentes de Medellín en {anio}. Toque una causa.
        </p>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-7">
          {causas.map((c) => {
            const Suyo = ICONO_DE_CAUSA[c] ?? Cruz;
            return (
              <li key={c} className="flex">
                <button
                  type="button"
                  aria-pressed={c === causa}
                  onClick={() => setPedida(c)}
                  className="tono-piedra losa flex w-full flex-col items-center gap-2 px-2 pb-3 pt-6 text-center"
                >
                  <Suyo className="size-8" />
                  <span className="cifra text-2xl">{textoCifra(buscar(CONTEO, c, "05001"))}</span>
                  <span className="text-xs leading-snug">{c}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div aria-live="polite" className="tono-duelo grid gap-6 rounded-2xl p-5 sm:p-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-4">
          <p className="antetitulo tenue">Causa elegida · {anio}</p>
          <h3 className="titular text-2xl sm:text-3xl">{causa}</h3>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Icono className="size-12" />
            <span className="cifra text-6xl">{textoCifra(deMedellin)}</span>
            <span className="tenue max-w-40 text-sm">defunciones de residentes de Medellín</span>
          </p>
          {deMedellin?.valor != null && (
            <>
              <Pictograma
                cantidad={deMedellin.valor}
                porFigura={POR_FIGURA}
                Icono={Persona}
                tamano="size-7"
                descripcion={`${textoCifra(deMedellin)} muertes`}
              />
              <p className="tenue text-xs">Cada figura representa {numero(POR_FIGURA)} personas.</p>
            </>
          )}
        </div>
        <div className="space-y-3 rounded-xl bg-black/30 p-4">
          {hayTasa ? (
            <>
              <p className="text-sm font-semibold">Tasa bruta por 100.000 habitantes</p>
              <BarrasComparadas
                barras={TERRITORIOS.map((t) => ({
                  nombre: t.nombre,
                  fila: buscar(TASA, causa, t.codigo),
                  principal: t.clave === "medellin",
                }))}
              />
              <p className="tenue text-xs">
                No está ajustada por edad: no indica qué territorio está mejor.
              </p>
            </>
          ) : (
            <p className="tenue text-sm">
              Un año parcial no tiene tasa. Elija un año completo para comparar con Antioquia y Colombia.
            </p>
          )}
        </div>
      </div>

      {hayTasa && (
        <Desplegable titulo="Comparar todas las causas con Antioquia y Colombia">
          <Barras
            titulo={`Grandes causas de muerte, ${anio}`}
            unidad="Defunciones por 100.000 habitantes (tasa bruta, sin ajuste por edad). Elija una causa."
            series={SERIES_TERRITORIOS}
            elegido={causa}
            alElegir={setPedida}
            grupos={causas.map((c) => ({
              clave: c,
              etiqueta: c,
              valores: SERIES_TERRITORIOS.map((serie) => {
                const codigo = TERRITORIOS.find((t) => t.clave === serie.clave)!.codigo;
                const fila = buscar(TASA, c, codigo);
                return { serie, valor: fila?.valor ?? null, texto: textoCifra(fila) };
              }),
            }))}
          />
        </Desplegable>
      )}
      <Desplegable titulo="Ver la tabla de datos">
        <div className="space-y-6">
          {hayTasa && tabla(TASA, `Tasa bruta por 100.000 habitantes, ${anio}`)}
          {tabla(CONTEO, `Número de defunciones, ${anio}`)}
        </div>
      </Desplegable>
    </div>
  );
}
