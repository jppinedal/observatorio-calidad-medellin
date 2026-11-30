"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Insignia } from "@/componentes/ui/Bloques";
import { Selector } from "@/componentes/ui/Selector";
import { buscarSedes } from "@/lib/busqueda";
import { expandir } from "@/lib/compacto";
import { numero } from "@/lib/formato";
import type { Compacto, Ficha, FichaSede, Sede } from "@/lib/tipos";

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
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <section aria-label="Búsqueda de sedes" className="space-y-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={idTexto} className="text-sm font-semibold">
            Nombre, código o dirección
          </label>
          <input
            id={idTexto}
            type="search"
            value={texto}
            onChange={(e) => filtrar(setTexto)(e.target.value)}
            autoComplete="off"
            className="min-h-10 w-full rounded-md border border-borde bg-superficie px-3"
          />
        </div>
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
        <p aria-live="polite" className="text-sm text-suave">
          {!lista
            ? "Cargando el directorio…"
            : resultados.length === 1
              ? "1 sede encontrada"
              : `${numero(resultados.length)} sedes encontradas`}
        </p>
        <ul className="space-y-2 lg:max-h-[36rem] lg:overflow-y-auto">
          {resultados.slice(0, visibles).map((s) => (
            <li key={s.codigo_habilitacion}>
              <button
                type="button"
                onClick={() => elegir(s.codigo_habilitacion)}
                aria-current={s.codigo_habilitacion === elegida ? "true" : undefined}
                className="w-full rounded-md border border-borde bg-superficie p-3 text-left text-sm hover:bg-realce aria-current:border-acento aria-current:bg-realce"
              >
                <span className="block font-semibold break-words">{s.nombre_sede}</span>
                <span className="block text-suave">{s.direccion ?? "Sin dirección"}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  <Insignia>{s.naturaleza_juridica ?? "Sin dato"}</Insignia>
                  {s.es_ese && <Insignia>ESE</Insignia>}
                  {s.clase !== "IPS" && <Insignia>Transporte</Insignia>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {resultados.length > visibles && (
          <button
            type="button"
            onClick={() => setVisibles((n) => n + PASO)}
            className="min-h-10 w-full rounded-md border border-borde bg-superficie px-3 font-semibold hover:bg-realce"
          >
            Mostrar más resultados
          </button>
        )}
      </section>

      <section aria-label="Ficha de la sede" className="min-w-0 space-y-4">
        {!sede ? (
          <p className="rounded-lg border border-dashed border-borde p-4">
            {elegida && lista
              ? "Esa sede no está en el registro vigente de Medellín."
              : "Elija una sede de la lista para ver sus datos."}
          </p>
        ) : (
          <>
            <h2 ref={titulo} tabIndex={-1} className="text-xl font-semibold break-words">
              {sede.nombre_sede}
            </h2>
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
  );
}
