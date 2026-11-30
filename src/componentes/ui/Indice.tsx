/** Enlaces a las secciones de una página larga, numerados como ellas. */

export function Indice({ secciones }: { secciones: { id: string; titulo: string }[] }) {
  return (
    <nav aria-label="En esta página" className="mb-10">
      <ul className="flex flex-wrap gap-2">
        {secciones.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}-titulo`} className="pildora">
              <span aria-hidden="true" className="font-extralight">
                {String(i + 1).padStart(2, "0")}
              </span>
              {s.titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
