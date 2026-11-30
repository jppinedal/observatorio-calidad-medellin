/** Contenido plegado (tablas de datos y detalles). */

export function Desplegable({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-borde bg-superficie px-4 py-3">
      <summary className="flex list-none items-center justify-between gap-3 text-sm font-semibold">
        {titulo}
        <span aria-hidden="true" className="text-xl leading-none transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
