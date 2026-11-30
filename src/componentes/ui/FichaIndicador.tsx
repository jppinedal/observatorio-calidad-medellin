import type { Ficha } from "@/lib/tipos";

export function FichaIndicador({
  ficha,
  conNombre = false,
}: {
  ficha: Ficha;
  /** Muestra el nombre cuando hay varias fichas juntas y hay que distinguirlas. */
  conNombre?: boolean;
}) {
  const campos: [string, string][] = [
    ["Definición", ficha.definicion],
    ["Fórmula", ficha.formula],
    ["Numerador", ficha.numerador],
    ["Denominador", ficha.denominador],
    ["Unidad", ficha.unidad],
  ];
  return (
    <details className="group rounded-2xl border border-borde bg-superficie px-4 py-3">
      <summary className="flex list-none items-center justify-between gap-3 text-sm font-semibold">
        <span>
          Ficha del indicador
          <span className={conNombre ? "font-normal text-suave" : "sr-only"}>: {ficha.nombre}</span>
        </span>
        <span aria-hidden="true" className="text-xl leading-none transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <dl className="mt-3 space-y-3 text-sm">
        {campos.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt className="antetitulo text-acento">{nombre}</dt>
            <dd className="mt-0.5">{valor}</dd>
          </div>
        ))}
        {ficha.notas && (
          <div>
            <dt className="antetitulo text-acento">Notas</dt>
            <dd className="mt-0.5">{ficha.notas}</dd>
          </div>
        )}
      </dl>
      <p className="mt-3 text-sm">
        <a href={ficha.enlace_ficha}>
          {ficha.ficha_oficial
            ? `Ficha técnica oficial ${ficha.ficha_codigo ?? ""} (PDF)`
            : "Fuente del dato (no tiene ficha técnica oficial)"}
        </a>
      </p>
    </details>
  );
}
