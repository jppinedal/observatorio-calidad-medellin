import Link from "next/link";

import { NoDisponible, Seccion, Semaforo, Tarjeta, TituloPagina } from "@/componentes/ui/Bloques";
import { Mosaico } from "@/componentes/visual/Mosaico";
import { fecha } from "@/lib/formato";
import { KPIS, PAGINAS } from "@/lib/secciones";
import { TOLERANCIA } from "@/lib/semaforo";
import { catalogo, estadoFuentes, ficha, filasDeIndicadores } from "@/lib/servidor";

const TEMAS: Record<string, string> = {
  seguridad_efectividad: "Seguridad",
  percepcion_experiencia: "Experiencia",
  mortalidad: "Mortalidad",
  urgencias_traslados: "Urgencias",
};

export default function Inicio() {
  const filas = filasDeIndicadores(
    KPIS.map((k) => k.indicador),
    "seguridad_efectividad",
    "percepcion_experiencia",
    "mortalidad",
  );
  const tolerancia = Math.round(TOLERANCIA * 100);
  const actualizado = Object.values(estadoFuentes())
    .map((f) => f.ultimo_exito ?? "")
    .sort()
    .at(-1);
  const temas = PAGINAS.filter((p) => p.ruta !== "/");

  return (
    <>
      <TituloPagina
        grande
        rotulo="Medellín"
        antetitulo="Observatorio ciudadano · datos abiertos"
        titulo="La calidad de la atención hospitalaria, en cifras"
        extra={
          <>
            <ul className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {temas.map((p, i) => (
                <li key={p.ruta} className="border-t border-white/25 pt-2">
                  <Link href={p.ruta} className="group flex items-baseline gap-2 no-underline">
                    <span aria-hidden="true" className="text-2xl font-extralight opacity-60">
                      {String(i + 1).padStart(2, "0")}.
                    </span>
                    <span className="text-base font-bold uppercase tracking-tight group-hover:underline">
                      {p.titulo}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {actualizado && (
              <p className="tenue antetitulo mt-6">Datos actualizados el {fecha(actualizado)}</p>
            )}
          </>
        }
      >
        <p>
          Seguridad, mortalidad, urgencias y experiencia de las personas usuarias en Medellín,
          comparadas con Antioquia y Colombia. Cifras oficiales, cada una con su fecha de corte.
        </p>
      </TituloPagina>

      <Seccion
        id="indicadores"
        titulo="Indicadores clave"
        descripcion="La cifra de Medellín junto a la de Antioquia y Colombia del mismo periodo. Toque un mosaico para ver su serie completa."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {KPIS.map(({ indicador, ruta, tono, ancho, cien, chispa }, i) => {
            const datos = ficha(indicador);
            return (
              <li key={indicador} className={`flex [&>*]:w-full ${ancho}`}>
                <Mosaico
                  ficha={datos}
                  filas={filas}
                  tono={tono}
                  cien={cien}
                  chispa={chispa}
                  horizontal={ancho.includes("col-span-6")}
                  ruta={ruta}
                  orden={i}
                  antetitulo={TEMAS[datos.dimension]}
                />
              </li>
            );
          })}
        </ul>
      </Seccion>

      <Seccion id="semaforo" titulo="Cómo leer el semáforo">
        <Tarjeta>
          <ul className="flex flex-wrap gap-3">
            {(["mejor", "similar", "peor", "sin_juicio", "sin_dato"] as const).map((estado) => (
              <li key={estado}>
                <Semaforo estado={estado} />
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-sm">
            Compara a Medellín con Colombia en el mismo periodo. «Similar» significa que la
            diferencia no pasa del {tolerancia} %. Es un criterio de lectura de este sitio, no una
            calificación oficial. «Sin semáforo» marca cifras que no permiten decir que un valor sea
            mejor, como una tasa de mortalidad sin ajustar por edad.
          </p>
        </Tarjeta>
      </Seccion>

      <Seccion
        id="ausentes"
        titulo="Lo que no está disponible como dato abierto"
        descripcion="No se estima ni se rellena: se dice dónde buscar."
      >
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {catalogo().no_disponibles.map((dato) => (
            <li key={dato.id}>
              <NoDisponible dato={dato} />
            </li>
          ))}
        </ul>
      </Seccion>
    </>
  );
}
