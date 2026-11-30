/** Piezas básicas de la interfaz. */

import { fecha, numero, periodo as textoPeriodo, unidadVisible, valorFormateado } from "@/lib/formato";
import { ETIQUETAS, type Estado } from "@/lib/semaforo";
import { reportesExcluidos } from "@/lib/series";
import type { Fila, NoDisponible as Ausencia } from "@/lib/tipos";

/** Portada de cada página: bloque oscuro con rótulo vertical y titular editorial. */
export function TituloPagina({
  titulo,
  rotulo,
  antetitulo,
  children,
}: {
  titulo: string;
  /** Palabra del bloque vertical; es decorativa. */
  rotulo?: string;
  antetitulo?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="tono-tinta aparece mb-10 flex overflow-hidden rounded-2xl">
      {rotulo && (
        <div aria-hidden="true" className="hidden w-16 shrink-0 justify-center bg-carmin pt-6 sm:flex lg:w-20">
          <span className="rotate-180 text-3xl font-bold uppercase tracking-tight text-sobre-carmin [writing-mode:vertical-rl] lg:text-4xl">
            {rotulo}
          </span>
        </div>
      )}
      <div className="min-w-0 flex-1 border-t-8 border-carmin p-5 sm:border-t-0 sm:p-8 lg:p-10">
        {antetitulo && <p className="antetitulo tenue">{antetitulo}</p>}
        <h1 className="titular mt-2 text-3xl sm:text-5xl">{titulo}</h1>
        {children && <div className="tenue mt-4 max-w-2xl text-sm sm:text-base">{children}</div>}
      </div>
    </div>
  );
}

export function Seccion({
  id,
  titulo,
  descripcion,
  children,
}: {
  id: string;
  titulo: string;
  descripcion?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-titulo`} className="mt-14 first:mt-0">
      <div className="flex items-start gap-3 border-t-2 border-texto pt-3 sm:gap-5">
        <span
          aria-hidden="true"
          className="numero-de-seccion w-12 shrink-0 text-4xl font-extralight leading-none text-suave sm:w-20 sm:text-6xl"
        />
        <div className="min-w-0">
          <h2 id={`${id}-titulo`} className="text-xl font-bold uppercase leading-tight tracking-tight sm:text-3xl">
            {titulo}
          </h2>
          {descripcion && <div className="mt-2 max-w-3xl text-sm text-suave">{descripcion}</div>}
        </div>
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function Tarjeta({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-borde bg-superficie p-5 ${className}`}>{children}</div>;
}

export function Insignia({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-borde bg-realce px-2 text-xs font-medium text-texto">
      {children}
    </span>
  );
}

const ESTILOS: Record<Estado, { icono: string; caja: string; marca: string }> = {
  mejor: { icono: "▲", caja: "border-bien bg-superficie text-texto", marca: "text-bien" },
  similar: { icono: "■", caja: "border-alerta bg-superficie text-texto", marca: "text-alerta" },
  // Sin rojo: «peor» se distingue por el bloque oscuro, el triángulo y el texto.
  peor: { icono: "▼", caja: "border-white/50 bg-[var(--mal-fondo)] text-[var(--mal-texto)]", marca: "" },
  sin_juicio: { icono: "–", caja: "border-borde bg-superficie text-texto", marca: "text-suave" },
  sin_dato: { icono: "?", caja: "border-borde bg-superficie text-texto", marca: "text-suave" },
};

/** El estado siempre va con texto e icono: el color solo no dice nada. */
export function Semaforo({ estado }: { estado: Estado }) {
  const { icono, caja, marca } = ESTILOS[estado];
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-0.5 text-xs font-semibold ${caja}`}>
      <span aria-hidden="true" className={marca}>
        {icono}
      </span>
      {ETIQUETAS[estado]}
    </span>
  );
}

export type Dato = Pick<Fila, "valor" | "suprimido" | "unidad">;

/** Texto de una cifra: valor, «Oculto» si es privada o «Sin dato». */
export function textoCifra(fila: Dato | undefined): string {
  if (!fila) return "Sin dato";
  if (fila.suprimido) return "Oculto";
  return fila.valor === null ? "Sin dato" : valorFormateado(fila.valor, fila.unidad);
}

export function Cifra({
  fila,
  grande = false,
  conUnidad = true,
}: {
  fila: Dato | undefined;
  grande?: boolean;
  /** En tablas la unidad va en el título para no repetirla en cada celda. */
  conUnidad?: boolean;
}) {
  const hayValor = fila && !fila.suprimido && fila.valor !== null;
  return (
    <span>
      <span className={grande && hayValor ? "cifra text-4xl sm:text-5xl" : "font-semibold"}>
        {textoCifra(fila)}
      </span>
      {conUnidad && hayValor && unidadVisible(fila.unidad) && (
        <span className="tenue ml-1.5 text-sm">{unidadVisible(fila.unidad)}</span>
      )}
      {fila?.suprimido && <span className="tenue ml-1 text-sm">(menos de 5 casos)</span>}
    </span>
  );
}

export function Corte({ fila }: { fila: Pick<Fila, "periodo" | "fecha_corte" | "es_preliminar"> }) {
  return (
    <p className="tenue text-xs">
      Periodo {textoPeriodo(fila.periodo)} · corte {fecha(fila.fecha_corte)}{" "}
      {fila.es_preliminar && <Insignia>Cifra preliminar</Insignia>}
    </p>
  );
}

/** Aviso de cuántos reportes se dejaron fuera de las cifras que se están viendo. */
export function Excluidos({ celdas }: { celdas: Parameters<typeof reportesExcluidos>[0] }) {
  const excluidos = reportesExcluidos(celdas);
  if (excluidos.length === 0) return null;
  return (
    <p className="tenue text-xs">
      Reportes excluidos por inconsistentes:{" "}
      {excluidos.map((e) => `${e.nombre} ${numero(e.reportes)}`).join(", ")}.
    </p>
  );
}

export function NoDisponible({ dato }: { dato: Ausencia }) {
  return (
    <div className="h-full rounded-2xl border-2 border-dashed border-borde p-5">
      <p className="antetitulo text-acento">Sin dato abierto</p>
      <p className="mt-2 font-semibold">{dato.nombre}</p>
      <p className="mt-1 text-sm">{dato.mensaje}.</p>
      <p className="mt-2 text-sm">
        Fuente alternativa: <a href={dato.url}>{dato.alternativa}</a>
      </p>
    </div>
  );
}

/** Varias ausencias juntas, en filas: lo mismo que `NoDisponible` ocupando menos. */
export function ListaNoDisponible({ datos }: { datos: Ausencia[] }) {
  return (
    <ul className="grid overflow-hidden rounded-2xl border border-borde bg-superficie md:grid-cols-2">
      {datos.map((dato) => (
        <li key={dato.id} className="border-b border-borde p-4 md:odd:border-r">
          <p className="text-sm font-semibold">{dato.nombre}</p>
          <p className="mt-1 text-xs text-suave">{dato.mensaje}.</p>
          <p className="mt-1 text-xs">
            Fuente alternativa: <a href={dato.url}>{dato.alternativa}</a>
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Advertencia({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-r-xl border-l-4 border-ambar bg-superficie p-4 text-sm">
      <p className="font-semibold">
        <span aria-hidden="true">⚠ </span>
        {titulo}
      </p>
      <div className="mt-1">{children}</div>
    </div>
  );
}
