/** Enlaces a las secciones de una página larga. */

export function Indice({ secciones }: { secciones: { id: string; titulo: string }[] }) {
  return (
    <nav aria-label="En esta página" className="mb-8">
      <ul className="flex flex-wrap gap-2">
        {secciones.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}-titulo`}
              className="inline-block rounded-md border border-borde bg-superficie px-3 py-1.5 text-sm hover:bg-realce"
            >
              {s.titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
