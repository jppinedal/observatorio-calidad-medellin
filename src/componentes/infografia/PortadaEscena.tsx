/**
 * Portada de página con una escena al lado del texto. Dibuja una ilustración propia; si existe
 * una fotografía en public/img (con permiso para publicarla), la usa. Solo para componentes de
 * servidor.
 */

import { fotoOpcional } from "@/lib/foto";

const MASCARA =
  "[mask-image:linear-gradient(to_top,transparent,black_35%)] md:[mask-composite:intersect] md:[mask-image:linear-gradient(to_right,transparent,black_38%),linear-gradient(to_top,transparent,black_22%)]";

export function PortadaEscena({
  tono,
  nombreFoto,
  antetitulo,
  titulo,
  children,
  destacado,
  pie,
  escena,
  separador,
  fundido = true,
}: {
  /** Clase del bloque de color. */
  tono: string;
  /** Nombre del archivo de la foto opcional, sin extensión. */
  nombreFoto: string;
  antetitulo: string;
  titulo: string;
  children: React.ReactNode;
  /** Cifra principal bajo el texto. */
  destacado?: React.ReactNode;
  pie?: React.ReactNode;
  /** Ilustración que ocupa su lado de la portada; es decorativa. */
  escena: React.ReactNode;
  separador: React.ReactNode;
  /** Fundir los bordes de la ilustración con el bloque. Las fotos siempre se funden. */
  fundido?: boolean;
}) {
  const foto = fotoOpcional(nombreFoto);
  return (
    <div className={`${tono} aparece mb-10 overflow-hidden rounded-2xl`}>
      <div className="grid md:grid-cols-[1fr_1.05fr]">
        <div className="order-2 p-5 sm:p-8 md:order-1 lg:p-10">
          <p className="antetitulo tenue">{antetitulo}</p>
          <h1 className="titular mt-2 text-4xl sm:text-5xl lg:text-6xl">{titulo}</h1>
          <div className="tenue mt-4 max-w-md text-sm sm:text-base">{children}</div>
          {destacado}
          {pie}
          {foto?.credito && <p className="tenue mt-3 text-xs">Foto: {foto.credito}</p>}
        </div>
        {/* La máscara funde la imagen con el color del bloque, sin bordes rectos. */}
        <div className={`relative order-1 min-h-56 md:order-2 md:min-h-[26rem] ${foto || fundido ? MASCARA : ""}`}>
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element -- sitio estático, sin optimizador
            <img src={foto.ruta} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            escena
          )}
        </div>
      </div>
      {separador}
    </div>
  );
}
