/**
 * Figuras repetidas para dibujar una cantidad: cada una vale `paso` y la última se rellena en
 * parte. Es una escala del dibujo; la cifra exacta va al lado.
 */
export function Hilera({
  valor,
  paso = 1,
  puestos,
  llena,
  vacia,
  descripcion,
  className = "flex flex-wrap gap-1",
  casilla = "size-6",
  style,
}: {
  valor: number;
  paso?: number;
  /** Cuántas casillas dibujar en total. */
  puestos: number;
  llena: React.ReactNode;
  vacia: React.ReactNode;
  /** Texto que leen los lectores de pantalla en lugar de las figuras. */
  descripcion: string;
  className?: string;
  casilla?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div role="img" aria-label={descripcion} className={className} style={style}>
      {Array.from({ length: puestos }, (_, i) => {
        const parte = Math.min(Math.max(valor / paso - i, 0), 1);
        const entera = parte >= 0.98;
        return (
          <span key={i} className={`relative block ${casilla}`}>
            {!entera && <span className="absolute inset-0">{vacia}</span>}
            {parte > 0.02 && (
              <span
                className="absolute inset-0"
                style={entera ? undefined : { clipPath: `inset(0 ${(1 - parte) * 100}% 0 0)` }}
              >
                {llena}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
