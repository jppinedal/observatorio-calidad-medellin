/**
 * Mosaico de un indicador: la cifra de Medellín en grande, la comparación con Antioquia y
 * Colombia del mismo periodo y, según el caso, cien puntos o la evolución.
 */

import Link from "next/link";

import { Corte, Excluidos, Semaforo, textoCifra } from "@/componentes/ui/Bloques";
import { periodo as textoPeriodo, unidadVisible } from "@/lib/formato";
import { semaforo } from "@/lib/semaforo";
import { comparacionReciente, serieComparada, trazos } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { BarrasComparadas } from "./BarrasComparadas";
import { Chispa } from "./Chispa";
import { Cien } from "./Cien";

export type Tono = "papel" | "tinta" | "carmin" | "ambar" | "grafito" | "duelo";

export function Mosaico({
  ficha,
  filas,
  tono = "papel",
  titulo,
  antetitulo,
  ruta,
  cien = false,
  chispa = false,
  horizontal = false,
  orden = 0,
  nivel = 3,
  className = "",
}: {
  ficha: Ficha;
  filas: Fila[];
  tono?: Tono;
  titulo?: string;
  antetitulo?: string;
  /** Página de detalle: hace clicable todo el mosaico. */
  ruta?: string;
  /** Dibujar los cien puntos (solo porcentajes). */
  cien?: boolean;
  chispa?: boolean;
  /** En un mosaico ancho, las barras van junto a la cifra. */
  horizontal?: boolean;
  /** Posición para la entrada escalonada. */
  orden?: number;
  nivel?: 2 | 3;
  className?: string;
}) {
  const datos = comparacionReciente(filas, ficha.id);
  const Titulo = nivel === 2 ? "h2" : "h3";
  const puntos = chispa ? serieComparada(filas, ficha.id, ficha.quiebre_serie?.desde) : [];
  const medellin = datos?.medellin;
  const hayValor = medellin && !medellin.suprimido && medellin.valor !== null;

  return (
    <article
      className={`tono-${tono} aparece flex flex-col gap-4 rounded-2xl p-5 ${ruta ? "clicable" : ""} ${className}`}
      style={{ "--orden": orden } as React.CSSProperties}
    >
      <header>
        {antetitulo && <p className="antetitulo tenue">{antetitulo}</p>}
        <Titulo className="mt-1 text-base font-semibold leading-snug">{titulo ?? ficha.nombre}</Titulo>
      </header>

      {medellin ? (
        <>
          <div className={horizontal ? "grid items-end gap-5 md:grid-cols-2" : "contents"}>
            <div className="flex items-end justify-between gap-4">
              <p className="min-w-0">
                <span className={`cifra block whitespace-nowrap text-5xl ${cien ? "" : "sm:text-6xl"}`}>
                  {textoCifra(medellin)}
                </span>
                <span className="tenue mt-2 block text-xs">
                  {hayValor && unidadVisible(medellin.unidad) ? `${unidadVisible(medellin.unidad)} · ` : ""}
                  Medellín
                </span>
              </p>
              {cien && hayValor && <Cien porcentaje={medellin.valor!} />}
            </div>

            <BarrasComparadas
              barras={[
                { nombre: "Medellín", fila: medellin, principal: true },
                { nombre: "Antioquia", fila: datos.antioquia },
                { nombre: "Colombia", fila: datos.colombia },
              ]}
            />
          </div>

          {chispa && puntos.length > 1 && (
            <Chispa
              trazos={trazos(puntos, "medellin")}
              puntos={puntos.length}
              descripcion={`Medellín, ${textoPeriodo(puntos[0].periodo)} a ${textoPeriodo(puntos[puntos.length - 1].periodo)}${
                puntos.some((p) => p.despuesDelQuiebre) && puntos.some((p) => !p.despuesDelQuiebre)
                  ? "; la línea se corta donde cambia la serie"
                  : ""
              }`}
            />
          )}

          <div className="mt-auto space-y-2">
            <Semaforo estado={semaforo(medellin, datos.colombia, ficha.sentido)} />
            <Corte fila={medellin} />
            <Excluidos celdas={datos} />
          </div>
        </>
      ) : (
        <p className="tenue">Sin dato publicado.</p>
      )}

      {ruta && (
        <p>
          <Link href={ruta} className="enlace-total text-sm font-semibold">
            Ver detalle<span className="sr-only"> de {ficha.nombre}</span> <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </article>
  );
}
