import Link from "next/link";

import { catalogo } from "@/lib/servidor";

export function AvisoGlobal() {
  const [autorreporte, ranking] = catalogo().avisos;
  return (
    <aside aria-label="Advertencia sobre los datos" className="border-b border-borde bg-realce">
      <p className="mx-auto max-w-6xl px-4 py-2 text-sm">
        <strong>Antes de comparar:</strong> {autorreporte} {ranking}{" "}
        <Link href="/metodologia/">Cómo leer estos datos</Link>.
      </p>
    </aside>
  );
}
