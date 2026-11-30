"use client";

import { Advertencia, Cifra, Tarjeta } from "@/componentes/ui/Bloques";
import { Tabla } from "@/componentes/ui/Tabla";
import { fecha, numero, periodo as textoPeriodo } from "@/lib/formato";
import type { Ficha, FichaSede, Sede } from "@/lib/tipos";

/** indicador → periodo → totales de Medellín y Colombia para comparar. */
export type Referencia = Record<
  string,
  Record<string, Partial<Record<"medellin" | "colombia", { valor: number | null; suprimido: boolean }>>>
>;

export function DatosDeSede({ sede }: { sede: Sede }) {
  const campos: [string, string][] = [
    ["Prestador", sede.nombre_prestador],
    ["Código de habilitación de la sede", sede.codigo_habilitacion],
    ["Tipo", sede.clase],
    ["Naturaleza jurídica", sede.naturaleza_juridica ?? "Sin dato"],
    ["Empresa Social del Estado", sede.es_ese ? "Sí" : "No"],
    ["Dirección registrada", sede.direccion ?? "Sin dato"],
  ];
  return (
    <Tarjeta>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {campos.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt className="text-suave">{nombre}</dt>
            <dd className="font-medium break-words">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-suave">
        Registro Especial de Prestadores (REPS), corte {fecha(sede.fecha_corte)}
      </p>
    </Tarjeta>
  );
}

export function ReportesDeSede({
  datos,
  indicadores,
  fichas,
  referencia,
}: {
  datos: FichaSede;
  /** Orden en que se muestran. */
  indicadores: string[];
  fichas: Record<string, Ficha>;
  referencia: Referencia;
}) {
  const presentes = indicadores.filter((id) => datos.indicadores[id]?.length);
  const hayExcluidos = presentes.some((id) => datos.indicadores[id].some((p) => p.excluido));
  const capacidad = [...datos.capacidad].sort(
    (a, b) => a.grupo.localeCompare(b.grupo, "es") || a.descripcion.localeCompare(b.descripcion, "es"),
  );

  return (
    <>
      <h3 className="text-lg font-semibold">Indicadores reportados</h3>
      {presentes.length === 0 ? (
        <p>
          No hay reportes de la Resolución 256 de esta sede en los periodos publicados. Eso no dice
          nada sobre su calidad.
        </p>
      ) : (
        <>
          <Advertencia titulo="Sin semáforo por institución">
            Son cifras autorreportadas. Con pocos casos cambian mucho y cada institución atiende
            pacientes distintos, así que no sirven para ordenar hospitales.
          </Advertencia>
          {hayExcluidos && (
            <p className="text-sm">
              «Excluido»: ese reporte traía un numerador mayor que el denominador, lo que no es
              posible. No se publican sus cifras ni entra en los totales.
            </p>
          )}
          <Tabla
            titulo="Último reporte de la sede, junto a Medellín y Colombia del mismo periodo"
            columnas={[
              { titulo: "Indicador" },
              { titulo: "Sede", numerica: true },
              { titulo: "Medellín", numerica: true },
              { titulo: "Colombia", numerica: true },
              { titulo: "Periodo" },
            ]}
            filas={presentes.map((id) => {
              const ultimo = datos.indicadores[id].at(-1)!;
              const { unidad, nombre } = fichas[id];
              const del = referencia[id]?.[ultimo.periodo];
              return {
                clave: id,
                celdas: [
                  <span key="n">
                    {nombre}
                    <span className="block text-xs text-suave">{unidad}</span>
                  </span>,
                  ultimo.excluido ? (
                    "Excluido"
                  ) : (
                    <Cifra key="s" fila={{ ...ultimo, unidad }} conUnidad={false} />
                  ),
                  <Cifra key="m" fila={del?.medellin && { ...del.medellin, unidad }} conUnidad={false} />,
                  <Cifra key="c" fila={del?.colombia && { ...del.colombia, unidad }} conUnidad={false} />,
                  textoPeriodo(ultimo.periodo),
                ],
              };
            })}
          />
          <h3 className="pt-2 text-lg font-semibold">Historia de la sede</h3>
          <ul className="space-y-2">
            {presentes.map((id) => (
              <li key={id}>
                <details className="rounded-lg border border-borde bg-superficie p-3">
                  <summary className="cursor-pointer font-medium">{fichas[id].nombre}</summary>
                  <div className="mt-2">
                    <Tabla
                      titulo={`${fichas[id].nombre} (${fichas[id].unidad})`}
                      tituloVisible={false}
                      columnas={[
                        { titulo: "Periodo" },
                        { titulo: "Valor", numerica: true },
                        { titulo: "Numerador", numerica: true },
                        { titulo: "Denominador", numerica: true },
                      ]}
                      filas={[...datos.indicadores[id]].reverse().map((p) => ({
                        clave: p.periodo,
                        celdas: [
                          textoPeriodo(p.periodo),
                          p.excluido ? (
                            "Excluido"
                          ) : (
                            <Cifra key="v" fila={{ ...p, unidad: fichas[id].unidad }} conUnidad={false} />
                          ),
                          conteo(p.numerador, p),
                          conteo(p.denominador, p),
                        ],
                      }))}
                    />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="pt-2 text-lg font-semibold">Capacidad instalada declarada</h3>
      {capacidad.length === 0 ? (
        <p>No hay capacidad instalada publicada para esta sede en el corte de 2022.</p>
      ) : (
        <Tabla
          titulo={`Capacidad instalada en el REPS, corte ${fecha(capacidad[0].fecha_corte)}`}
          columnas={[{ titulo: "Grupo" }, { titulo: "Tipo" }, { titulo: "Cantidad", numerica: true }]}
          filas={capacidad.map((c) => ({
            clave: `${c.grupo}·${c.descripcion}`,
            celdas: [c.grupo, c.descripcion, numero(c.cantidad)],
          }))}
        />
      )}
    </>
  );
}

function conteo(valor: number | null, punto: { suprimido: boolean; excluido: boolean }): string {
  if (valor !== null) return numero(valor, Number.isInteger(valor) ? 0 : 1);
  if (punto.excluido) return "—";
  return punto.suprimido ? "Oculto" : "Sin dato";
}
