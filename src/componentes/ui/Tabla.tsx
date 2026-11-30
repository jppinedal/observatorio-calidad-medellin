/** Tabla accesible: con título, encabezados y desplazamiento horizontal alcanzable con teclado. */

export interface Columna {
  titulo: string;
  numerica?: boolean;
}

export function Tabla({
  titulo,
  columnas,
  filas,
  tituloVisible = true,
}: {
  titulo: string;
  columnas: Columna[];
  filas: { clave: string; celdas: React.ReactNode[] }[];
  tituloVisible?: boolean;
}) {
  return (
    <div role="region" aria-label={titulo} tabIndex={0} className="max-w-full overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className={tituloVisible ? "pb-2 text-left font-semibold" : "sr-only"}>{titulo}</caption>
        <thead>
          <tr className="border-b border-borde">
            {columnas.map((c) => (
              <th
                key={c.titulo}
                scope="col"
                className={`px-2 py-2 font-semibold ${c.numerica ? "text-right" : "text-left"}`}
              >
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map(({ clave, celdas }) => (
            <tr key={clave} className="border-b border-borde/60">
              {celdas.map((celda, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-2 py-1.5 text-left font-normal">
                    {celda}
                  </th>
                ) : (
                  <td
                    key={i}
                    className={`px-2 py-1.5 ${columnas[i]?.numerica ? "text-right tabular-nums" : ""}`}
                  >
                    {celda}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
