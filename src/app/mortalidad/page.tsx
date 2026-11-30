import type { Metadata } from "next";

import { SerieIndicador, TablaDeSerie } from "@/componentes/graficas/SerieIndicador";
import { Causas } from "@/componentes/mortalidad/Causas";
import { MapaMortalidad } from "@/componentes/mortalidad/MapaMortalidad";
import { BloqueIndicador } from "@/componentes/ui/BloqueIndicador";
import { Cifra, Corte, NoDisponible, Seccion, Tarjeta, TituloPagina } from "@/componentes/ui/Bloques";
import { Comparacion } from "@/componentes/ui/Comparacion";
import { FichaIndicador } from "@/componentes/ui/FichaIndicador";
import { Indice } from "@/componentes/ui/Indice";
import { periodo as textoPeriodo } from "@/lib/formato";
import { extremos, filasDe, serieComparada, ultimoAcumulado } from "@/lib/series";
import { comunas, ficha, filasDeDimension, noDisponible } from "@/lib/servidor";

export const metadata: Metadata = { title: "Mortalidad" };

const SECCIONES = [
  { id: "general", titulo: "Mortalidad general" },
  { id: "causas", titulo: "Causas de muerte" },
  { id: "infantil", titulo: "Mortalidad infantil" },
  { id: "materna", titulo: "Mortalidad materna" },
  { id: "perinatal", titulo: "Mortalidad perinatal" },
  { id: "institucion", titulo: "Muertes en instituciones de salud" },
  { id: "comunas", titulo: "Mapa por comunas" },
];

export default function Mortalidad() {
  const filas = filasDeDimension("mortalidad");
  const de = (...ids: string[]) => filas.filter((f) => ids.includes(f.indicador_id));

  // Gráfica materna: Medellín y Antioquia (Gobernación) y la línea del país (SISPRO).
  const materna = [
    ...de("mortalidad_materna").filter((f) => /^\d{4}$/.test(f.periodo)),
    ...de("res256_d12_mortalidad_materna").map((f) => ({ ...f, indicador_id: "mortalidad_materna" })),
  ];
  const trienio = ultimoAcumulado(de("mortalidad_materna"));
  const trienioMedellin = trienio.find((f) => f.territorio_cod === "05001");
  const trienioAntioquia = trienio.find((f) => f.territorio_cod === "05");
  const ultimoDeComunas = extremos(de("mortalidad_general_comuna"))?.[1];

  const tablaAnual = (id: string, titulo: string) => (
    <TablaDeSerie titulo={titulo} puntos={serieComparada(filasDe(filas, id), id)} tituloVisible />
  );

  return (
    <>
      <TituloPagina titulo="Mortalidad">
        <p>
          Las muertes dependen de muchas cosas además de la atención hospitalaria: edad de la
          población, violencia, condiciones de vida. Estas cifras describen, no califican a los
          hospitales.
        </p>
      </TituloPagina>
      <Indice secciones={SECCIONES} />

      <Seccion
        id="general"
        titulo="Mortalidad general"
        descripcion="Defunciones no fetales según el lugar de residencia (DANE, Estadísticas Vitales). Las tasas son brutas: no están ajustadas por edad, así que no indican qué territorio está mejor."
      >
        <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
          <div className="space-y-3">
            <Comparacion
              ficha={ficha("mortalidad_general_tasa")}
              filas={de("mortalidad_general_tasa")}
              titulo="Tasa bruta más reciente"
            />
            <FichaIndicador ficha={ficha("mortalidad_general_tasa")} />
          </div>
          <Tarjeta className="min-w-0 space-y-5">
            {tablaAnual("mortalidad_general_defunciones", "Número de defunciones")}
            {tablaAnual("mortalidad_general_tasa", "Tasa bruta por 100.000 habitantes")}
          </Tarjeta>
        </div>
      </Seccion>

      <Seccion
        id="causas"
        titulo="Causas de muerte"
        descripcion="Grandes grupos de la lista 6/67 de la Organización Panamericana de la Salud, según residencia."
      >
        <Causas filas={de("mortalidad_gran_causa_tasa", "mortalidad_gran_causa_defunciones")} />
        <FichaIndicador ficha={ficha("mortalidad_gran_causa_defunciones")} />
      </Seccion>

      <Seccion id="infantil" titulo="Mortalidad infantil">
        <BloqueIndicador ficha={ficha("res256_d13_mortalidad_infantil")} filas={filas} />
      </Seccion>

      <Seccion
        id="materna"
        titulo="Mortalidad materna"
        descripcion="Las líneas de Medellín y Antioquia vienen de la Gobernación de Antioquia; la de Colombia, de SISPRO. Al ser fuentes distintas, la comparación con el país es solo de referencia. En Medellín son pocas muertes al año: la razón cambia mucho de un año a otro y se oculta cuando son menos de 5."
      >
        <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
          <div className="space-y-3">
            <Tarjeta className="space-y-2">
              <h3 className="font-semibold">
                Acumulado {trienio[0] ? textoPeriodo(trienio[0].periodo) : "de tres años"}
              </h3>
              <p>
                <span className="block text-sm text-suave">Medellín</span>
                <Cifra fila={trienioMedellin} grande />
              </p>
              <p className="text-sm">
                <span className="block text-suave">Antioquia</span>
                <Cifra fila={trienioAntioquia} />
              </p>
              <p className="text-sm text-suave">No hay acumulado nacional del mismo periodo.</p>
              {trienioMedellin && <Corte fila={trienioMedellin} />}
            </Tarjeta>
            <FichaIndicador ficha={ficha("mortalidad_materna")} conNombre />
            <FichaIndicador ficha={ficha("res256_d12_mortalidad_materna")} conNombre />
          </div>
          <div className="min-w-0">
            <SerieIndicador
              ficha={ficha("mortalidad_materna")}
              filas={materna}
              titulo="Razón de mortalidad materna por año"
            />
          </div>
        </div>
      </Seccion>

      <Seccion
        id="perinatal"
        titulo="Mortalidad perinatal"
        descripcion="Se cuenta en la institución que atiende, no según dónde vive la madre. Medellín recibe partos de otros municipios."
      >
        <BloqueIndicador ficha={ficha("res256_p14_mortalidad_perinatal")} filas={filas} />
        <NoDisponible dato={noDisponible("mortalidad_perinatal_residencia")} />
      </Seccion>

      <Seccion
        id="institucion"
        titulo="Muertes en instituciones de salud"
        descripcion="Porcentaje de las muertes ocurridas en hospital, clínica o centro de salud. Se cuenta por el lugar donde ocurrió la muerte, no por residencia: no se puede comparar con las cifras de mortalidad general."
      >
        <Tarjeta>
          {tablaAnual("defunciones_en_institucion_pct", "Muertes ocurridas en una institución de salud (%)")}
        </Tarjeta>
        <NoDisponible dato={noDisponible("defunciones_institucion_medellin")} />
        <FichaIndicador ficha={ficha("defunciones_en_institucion_pct")} />
      </Seccion>

      <Seccion
        id="comunas"
        titulo="Mapa por comunas"
        descripcion={`Mortalidad general según la comuna o corregimiento de residencia (Alcaldía de Medellín). La serie llega hasta ${ultimoDeComunas}. Una tasa alta puede deberse a que allí viven más personas mayores.`}
      >
        <MapaMortalidad geojson={comunas()} filas={de("mortalidad_general_comuna")} />
        <FichaIndicador ficha={ficha("mortalidad_general_comuna")} />
      </Seccion>
    </>
  );
}
