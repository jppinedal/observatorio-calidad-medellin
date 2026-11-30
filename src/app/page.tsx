import Link from "next/link";

import { NoDisponible, Seccion, Semaforo, Tarjeta, TituloPagina } from "@/componentes/ui/Bloques";
import { Comparacion } from "@/componentes/ui/Comparacion";
import { KPIS, PAGINAS } from "@/lib/secciones";
import { TOLERANCIA } from "@/lib/semaforo";
import { catalogo, ficha, filasDeIndicadores } from "@/lib/servidor";

export default function Inicio() {
  const filas = filasDeIndicadores(
    KPIS.map((k) => k.indicador),
    "seguridad_efectividad",
    "percepcion_experiencia",
    "mortalidad",
  );
  const tolerancia = Math.round(TOLERANCIA * 100);

  return (
    <>
      <TituloPagina titulo="Calidad de la atención hospitalaria en Medellín">
        <p>
          Cifras oficiales y abiertas sobre seguridad, mortalidad, urgencias y experiencia de los
          usuarios, comparadas con Antioquia y Colombia. Cada dato muestra su fecha de corte.
        </p>
      </TituloPagina>

      <Seccion id="indicadores" titulo="Indicadores clave">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KPIS.map(({ indicador, ruta }) => {
            const datos = ficha(indicador);
            return (
              <li key={indicador} className="flex [&>*]:w-full">
                <Comparacion
                  ficha={datos}
                  filas={filas}
                  enlace={
                    <Link href={ruta}>
                      Ver detalle<span className="sr-only"> de {datos.nombre}</span>
                    </Link>
                  }
                />
              </li>
            );
          })}
        </ul>
      </Seccion>

      <Seccion id="semaforo" titulo="Cómo leer el semáforo">
        <Tarjeta>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {(["mejor", "similar", "peor", "sin_juicio", "sin_dato"] as const).map((estado) => (
              <li key={estado}>
                <Semaforo estado={estado} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">
            Compara a Medellín con Colombia en el mismo periodo. «Similar» significa que la
            diferencia no pasa del {tolerancia} %. Es un criterio de lectura de este sitio, no una
            calificación oficial. «Sin semáforo» marca cifras que no permiten decir que un valor sea
            mejor, como una tasa de mortalidad sin ajustar por edad.
          </p>
        </Tarjeta>
      </Seccion>

      <Seccion id="temas" titulo="Explorar por tema">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PAGINAS.filter((p) => p.ruta !== "/").map((p) => (
            <li key={p.ruta}>
              <Link
                href={p.ruta}
                className="block rounded-lg border border-borde bg-superficie p-4 font-semibold hover:bg-realce"
              >
                {p.titulo}
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion
        id="ausentes"
        titulo="Lo que no está disponible como dato abierto"
        descripcion="No se estima ni se rellena: se dice dónde buscar."
      >
        <ul className="grid gap-3 md:grid-cols-2">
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
