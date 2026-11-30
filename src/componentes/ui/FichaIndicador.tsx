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
    <details className="rounded-lg border border-borde bg-superficie p-3">
      <summary className="cursor-pointer font-semibold">
        Ficha del indicador
        <span className={conNombre ? "font-normal text-suave" : "sr-only"}>: {ficha.nombre}</span>
      </summary>
      <dl className="mt-3 space-y-2 text-sm">
        {campos.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt className="font-semibold">{nombre}</dt>
            <dd className="text-suave">{valor}</dd>
          </div>
        ))}
        {ficha.notas && (
          <div>
            <dt className="font-semibold">Notas</dt>
            <dd className="text-suave">{ficha.notas}</dd>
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
