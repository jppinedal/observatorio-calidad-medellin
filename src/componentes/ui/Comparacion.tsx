/** La cifra de Medellín junto a Antioquia y Colombia, del mismo periodo. */

import { semaforo } from "@/lib/semaforo";
import { comparacionReciente } from "@/lib/series";
import type { Ficha, Fila } from "@/lib/tipos";

import { Cifra, Corte, Excluidos, Semaforo, Tarjeta } from "./Bloques";

export function Comparacion({
  ficha,
  filas,
  titulo,
  enlace,
}: {
  ficha: Ficha;
  filas: Fila[];
  titulo?: string;
  enlace?: React.ReactNode;
}) {
  const datos = comparacionReciente(filas, ficha.id);
  const nombre = titulo ?? ficha.nombre;
  if (!datos?.medellin) {
    return (
      <Tarjeta>
        <h3 className="font-semibold">{nombre}</h3>
        <p className="text-suave">Sin dato publicado.</p>
      </Tarjeta>
    );
  }
  return (
    <Tarjeta className="flex flex-col gap-2">
      <h3 className="font-semibold">{nombre}</h3>
      <p>
        <span className="block text-sm text-suave">Medellín</span>
        <Cifra fila={datos.medellin} grande />
      </p>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-suave">Antioquia</dt>
          <dd>
            <Cifra fila={datos.antioquia} />
          </dd>
        </div>
        <div>
          <dt className="text-suave">Colombia</dt>
          <dd>
            <Cifra fila={datos.colombia} />
          </dd>
        </div>
      </dl>
      <Semaforo estado={semaforo(datos.medellin, datos.colombia, ficha.sentido)} />
      <Corte fila={datos.medellin} />
      <Excluidos celdas={datos} />
      {enlace && <p className="mt-auto text-sm">{enlace}</p>}
    </Tarjeta>
  );
}
