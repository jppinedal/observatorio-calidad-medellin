/**
 * Portada de urgencias con la luz roja del interior de una ambulancia. Dibuja una ilustración
 * propia; si existe una fotografía en public/img (con permiso para publicarla), la usa.
 * Solo para componentes de servidor.
 */

import { fotoOpcional } from "@/lib/foto";

import { InteriorAmbulancia, Pulso } from "./Ambulancia";

export function PortadaSirena({
  titulo,
  children,
  destacado,
}: {
  titulo: string;
  children: React.ReactNode;
  /** Cifra principal bajo el texto. */
  destacado?: React.ReactNode;
}) {
  const foto = fotoOpcional("urgencias");
  return (
    <div className="tono-sirena aparece mb-10 overflow-hidden rounded-2xl">
      <div className="grid md:grid-cols-[1fr_1.05fr]">
        <div className="order-2 p-5 sm:p-8 md:order-1 lg:p-10">
          <p className="antetitulo tenue">Cuando cada minuto cuenta</p>
          <h1 className="titular mt-2 text-4xl sm:text-5xl lg:text-6xl">{titulo}</h1>
          <div className="tenue mt-4 max-w-md text-sm sm:text-base">{children}</div>
          {destacado}
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-current px-4 py-1.5 text-sm font-semibold">
            En una emergencia, llame al 123
          </p>
          {foto?.credito && <p className="tenue mt-3 text-xs">Foto: {foto.credito}</p>}
        </div>
        {/* La máscara funde la imagen con el rojo del bloque, sin bordes rectos. */}
        <div className="relative order-1 min-h-56 [mask-image:linear-gradient(to_top,transparent,black_35%)] md:order-2 md:min-h-[26rem] md:[mask-composite:intersect] md:[mask-image:linear-gradient(to_right,transparent,black_38%),linear-gradient(to_top,transparent,black_22%)]">
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element -- sitio estático, sin optimizador
            <img src={foto.ruta} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <InteriorAmbulancia className="absolute inset-0 size-full" />
          )}
        </div>
      </div>
      <Pulso className="h-12 text-[#ff6b72]" />
    </div>
  );
}
