"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import { PinBotiquin } from "@/componentes/infografia/PinBotiquin";
import { Insignia } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { buscarSedes } from "@/lib/busqueda";
import { expandir } from "@/lib/compacto";
import { numero } from "@/lib/formato";
import type { Compacto, Ficha, FichaSede, Sede } from "@/lib/tipos";

import { DondeQueda } from "./DondeQueda";
import { DatosDeSede, ReportesDeSede, type Referencia } from "./FichaDeSede";

const PASO = 20;

async function pedir<T>(ruta: string): Promise<T> {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`${ruta}: ${respuesta.status}`);
  return (await respuesta.json()) as T;
}

export function Buscador({
  indicadores,
  fichas,
  referencia,
}: {
  indicadores: string[];
  fichas: Record<string, Ficha>;
  referencia: Referencia;
}) {
  const [sedes, setSedes] = useState<Sede[] | "error" | null>(null);
  const [texto, setTexto] = useState("");
  const [clase, setClase] = useState("");
  const [naturaleza, setNaturaleza] = useState("");
  const [visibles, setVisibles] = useState(PASO);
  const [elegida, setElegida] = useState<string | null>(null);
  const [cargada, setCargada] = useState<{ codigo: string; datos: FichaSede | "error" } | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const enfocar = useRef(false);
  const idTexto = useId();

  useEffect(() => {
    pedir<Compacto>("/data/directorio/ips.json")
      .then((datos) => setSedes(expandir<Sede>(datos)))
      .catch(() => setSedes("error"));
    // Permite enlazar una sede: /buscador/?sede=...
    const pedida = new URLSearchParams(window.location.search).get("sede");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la URL solo existe en el navegador
    if (pedida && /^\d{12}$/.test(pedida)) setElegida(pedida);
  }, []);

  useEffect(() => {
    if (!elegida) return;
    let vigente = true;
    pedir<FichaSede>(`/fichas/${elegida}.json`)
      .then((datos) => vigente && setCargada({ codigo: elegida, datos }))
      .catch(() => vigente && setCargada({ codigo: elegida, datos: "error" }));
    return () => {
      vigente = false;
    };
  }, [elegida]);

  const lista = Array.isArray(sedes) ? sedes : undefined;
  const resultados = useMemo(
    () => (lista ? buscarSedes(lista, { texto, clase, naturaleza }) : []),
    [lista, texto, clase, naturaleza],
  );
  const sede = lista?.find((s) => s.codigo_habilitacion === elegida);
  const datos = cargada?.codigo === elegida ? cargada?.datos : undefined;

  // El foco pasa a la ficha solo cuando la persona la elige, no al abrir un enlace.
  useEffect(() => {
    if (sede && enfocar.current) {
      enfocar.current = false;
      titulo.current?.focus();
    }
  }, [sede]);

  function elegir(codigo: string) {
    enfocar.current = true;
    setElegida(codigo);
    window.history.replaceState(null, "", `?sede=${codigo}`);
    if (codigo === elegida) titulo.current?.focus();
  }

  function filtrar(cambio: (valor: string) => void) {
    return (valor: string) => {
      cambio(valor);
      setVisibles(PASO);
    };
  }

  if (sedes === "error") {
    return <p role="alert">No se pudo cargar el directorio. Recargue la página para reintentar.</p>;
  }

  return (
    <div className="space-y-6">
      <section aria-label="Búsqueda de sedes" className="space-y-4">
        <div className="tono-carmin flex items-center gap-4 rounded-2xl p-5 sm:p-6">
          <PinBotiquin className="hidden h-20 w-16 shrink-0 drop-shadow-lg sm:block" />
          <div className="min-w-0 flex-1">
            <label htmlFor={idTexto} className="antetitulo block">
              Nombre, código o dirección
            </label>
            <input
              id={idTexto}
              type="search"
              value={texto}
              onChange={(e) => filtrar(setTexto)(e.target.value)}
              autoComplete="off"
              placeholder="Escriba el nombre de una clínica u hospital"
              className="mt-2 min-h-14 w-full rounded-full border-0 bg-superficie px-6 text-lg text-texto placeholder:text-suave"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <Selector
            etiqueta="Tipo de prestador"
            valor={clase}
            alCambiar={filtrar(setClase)}
            opciones={[
              { valor: "", texto: "Todos" },
              { valor: "IPS", texto: "IPS" },
              { valor: "Transporte especial de pacientes", texto: "Transporte especial de pacientes" },
            ]}
          />
          <Selector
            etiqueta="Naturaleza jurídica"
            valor={naturaleza}
            alCambiar={filtrar(setNaturaleza)}
            opciones={[
              { valor: "", texto: "Todas" },
              { valor: "Pública", texto: "Pública" },
              { valor: "Privada", texto: "Privada" },
              { valor: "Mixta", texto: "Mixta" },
            ]}
          />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <section aria-label="Resultados" className="space-y-3">
          <p aria-live="polite" className="antetitulo text-suave">
            {!lista
              ? "Cargando el directorio…"
              : resultados.length === 1
                ? "1 sede encontrada"
                : `${numero(resultados.length)} sedes encontradas`}
          </p>
          <ul className="space-y-2 lg:max-h-[40rem] lg:overflow-y-auto lg:p-1">
            {resultados.slice(0, visibles).map((s) => (
              <li key={s.codigo_habilitacion}>
                <button
                  type="button"
                  onClick={() => elegir(s.codigo_habilitacion)}
                  aria-current={s.codigo_habilitacion === elegida ? "true" : undefined}
                  className="group flex w-full items-start gap-3 rounded-2xl border border-l-4 border-borde bg-superficie p-3 text-left text-sm transition-colors hover:border-l-carmin hover:bg-realce aria-current:border-l-carmin aria-current:bg-realce"
                >
                  <PinBotiquin className="h-9 w-7 shrink-0 transition-transform group-hover:-translate-y-1 group-aria-current:-translate-y-1 group-aria-current:scale-125" />
                  <span className="block min-w-0 flex-1">
                    <span className="block font-semibold break-words">{s.nombre_sede}</span>
                    <span className="block text-suave">{s.direccion ?? "Sin dirección"}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      <Insignia>{s.naturaleza_juridica ?? "Sin dato"}</Insignia>
                      {s.es_ese && <Insignia>ESE</Insignia>}
                      {s.clase !== "IPS" && <Insignia>Transporte</Insignia>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {resultados.length > visibles && (
            <button type="button" onClick={() => setVisibles((n) => n + PASO)} className="pildora w-full justify-center">
              Mostrar más resultados
            </button>
          )}
        </section>

        <section aria-label="Ficha de la sede" className="min-w-0 space-y-4">
          {!sede ? (
            <div className="tono-plano flex flex-col items-center gap-4 rounded-2xl p-8 text-center">
              <PinBotiquin className="h-28 w-24 drop-shadow-lg" />
              <p className="rounded-full bg-superficie px-5 py-2 text-texto">
                {elegida && lista
                  ? "Esa sede no está en el registro vigente de Medellín."
                  : "Elija una sede de la lista para ver sus datos."}
              </p>
            </div>
          ) : (
            <>
              <div className="tono-tinta flex items-center gap-4 rounded-2xl border-t-8 border-t-carmin p-5">
                <PinBotiquin className="h-20 w-16 shrink-0" />
                <div className="min-w-0">
                  <p className="antetitulo tenue">Ficha de la sede</p>
                  <h2 ref={titulo} tabIndex={-1} className="titular mt-2 text-2xl break-words sm:text-3xl">
                    {sede.nombre_sede}
                  </h2>
                </div>
              </div>
              <DondeQueda direccion={sede.direccion} />
              <DatosDeSede sede={sede} />
              {datos === undefined && <p aria-live="polite">Cargando la ficha…</p>}
              {datos === "error" && <p role="alert">No se pudo cargar la ficha de esta sede.</p>}
              {datos && datos !== "error" && (
                <ReportesDeSede
                  datos={datos}
                  indicadores={indicadores}
                  fichas={fichas}
                  referencia={referencia}
                />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
