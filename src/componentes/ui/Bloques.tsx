/** Piezas básicas de la interfaz. */

import { fecha, numero, periodo as textoPeriodo, unidadVisible, valorFormateado } from "@/lib/formato";
import { ETIQUETAS, type Estado } from "@/lib/semaforo";
import { reportesExcluidos } from "@/lib/series";
import type { Fila, NoDisponible as Ausencia } from "@/lib/tipos";

export function TituloPagina({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">{titulo}</h1>
      {children && <div className="mt-2 max-w-3xl text-suave">{children}</div>}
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
    <section aria-labelledby={`${id}-titulo`} className="mt-10 first:mt-0">
      <h2 id={`${id}-titulo`} className="text-xl font-semibold">
        {titulo}
      </h2>
      {descripcion && <div className="mt-1 max-w-3xl text-sm text-suave">{descripcion}</div>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Tarjeta({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-borde bg-superficie p-4 ${className}`}>{children}</div>;
}

export function Insignia({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded border border-borde bg-realce px-1.5 text-xs font-medium">
      {children}
    </span>
  );
}

const ESTILOS: Record<Estado, { icono: string; color: string }> = {
  mejor: { icono: "▲", color: "text-bien" },
  similar: { icono: "■", color: "text-alerta" },
  peor: { icono: "▼", color: "text-mal" },
  sin_juicio: { icono: "–", color: "text-suave" },
  sin_dato: { icono: "?", color: "text-suave" },
};

/** El estado siempre va con texto e icono: el color solo no dice nada. */
export function Semaforo({ estado }: { estado: Estado }) {
  const { icono, color } = ESTILOS[estado];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
      <span aria-hidden="true" className={color}>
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
      <span className={grande && hayValor ? "text-3xl font-semibold" : "font-semibold"}>
        {textoCifra(fila)}
      </span>
      {conUnidad && hayValor && unidadVisible(fila.unidad) && (
        <span className="ml-1 text-sm text-suave">{unidadVisible(fila.unidad)}</span>
      )}
      {fila?.suprimido && <span className="ml-1 text-sm text-suave">(menos de 5 casos)</span>}
    </span>
  );
}

export function Corte({ fila }: { fila: Pick<Fila, "periodo" | "fecha_corte" | "es_preliminar"> }) {
  return (
    <p className="text-sm text-suave">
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
    <p className="text-sm text-suave">
      Reportes excluidos por inconsistentes:{" "}
      {excluidos.map((e) => `${e.nombre} ${numero(e.reportes)}`).join(", ")}.
    </p>
  );
}

export function NoDisponible({ dato }: { dato: Ausencia }) {
  return (
    <div className="rounded-lg border border-dashed border-borde bg-superficie p-4">
      <p className="font-semibold">{dato.nombre}</p>
      <p className="mt-1">{dato.mensaje}.</p>
      <p className="mt-1 text-sm">
        Fuente alternativa: <a href={dato.url}>{dato.alternativa}</a>
      </p>
    </div>
  );
}

export function Advertencia({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border-l-4 border-alerta bg-realce p-3 text-sm">
      <p className="font-semibold">
        <span aria-hidden="true">⚠ </span>
        {titulo}
      </p>
      <div className="mt-1">{children}</div>
    </div>
  );
}
