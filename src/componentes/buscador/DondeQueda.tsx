import { PinBotiquin } from "@/componentes/infografia/PinBotiquin";
import { enlaceDeMapa } from "@/lib/busqueda";

/**
 * Dirección registrada de una sede con un enlace para buscarla en un mapa externo. El sitio no
 * ubica las sedes por su cuenta: el registro no trae coordenadas.
 */
export function DondeQueda({ direccion }: { direccion: string | null }) {
  if (!direccion) return null;
  return (
    <div className="tono-plano flex flex-wrap items-center gap-4 rounded-2xl p-5">
      <PinBotiquin className="h-14 w-11 shrink-0 drop-shadow-md" />
      <div className="min-w-0 flex-1 rounded-xl bg-superficie p-3">
        <p className="antetitulo text-suave">Dónde queda</p>
        <p className="font-semibold break-words">{direccion}</p>
        <p className="mt-2 text-sm">
          <a href={enlaceDeMapa(direccion)} target="_blank" rel="noopener noreferrer">
            Buscar esta dirección en Google Maps
          </a>{" "}
          <span className="text-suave">
            (se abre fuera de este sitio; el resultado depende de cómo esté escrita la dirección)
          </span>
        </p>
      </div>
    </div>
  );
}
