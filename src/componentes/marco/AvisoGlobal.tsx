import Link from "next/link";

import { catalogo } from "@/lib/servidor";

export function AvisoGlobal() {
  const [autorreporte, ranking] = catalogo().avisos;
  return (
    <aside aria-label="Advertencia sobre los datos" className="mx-auto w-full max-w-6xl px-4 pt-3">
      <p className="rounded-r-md border-l-4 border-carmin bg-superficie px-3 py-2 text-xs sm:text-sm">
        <strong>Antes de comparar:</strong> {autorreporte} {ranking}{" "}
        <Link href="/metodologia/">Cómo leer estos datos</Link>.
      </p>
    </aside>
  );
}
