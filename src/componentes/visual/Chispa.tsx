/**
 * Minigráfica de evolución, desde cero para no exagerar los cambios. Los huecos y los
 * quiebres de serie cortan la línea. La serie completa está en la página de detalle.
 */

export function Chispa({
  trazos,
  puntos,
  descripcion,
}: {
  trazos: [number, number][][];
  /** Número total de periodos del eje. */
  puntos: number;
  descripcion: string;
}) {
  const todos = trazos.flat();
  if (puntos < 2 || todos.length < 2) return null;
  const maximo = Math.max(...todos.map(([, v]) => v)) || 1;
  const x = (i: number) => (i / (puntos - 1)) * 100;
  const y = (v: number) => 30 - (v / maximo) * 27;
  const [ultimoX, ultimoY] = todos[todos.length - 1];
  return (
    <figure>
      <div className="relative">
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true" className="block h-12 w-full">
          <line x1="0" x2="100" y1="30" y2="30" stroke="currentColor" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
          {trazos.map((trazo) => (
            <polyline
              key={trazo[0][0]}
              points={trazo.map(([i, v]) => `${x(i)},${y(v)}`).join(" ")}
              fill="none"
              stroke="var(--marca)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <span
          aria-hidden="true"
          className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${x(ultimoX)}%`, top: `${(y(ultimoY) / 32) * 100}%`, background: "var(--marca)" }}
        />
      </div>
      <figcaption className="tenue mt-1 text-xs">{descripcion}</figcaption>
    </figure>
  );
}
