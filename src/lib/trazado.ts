/** Convierte los polígonos de un mapa en trazos de SVG para dibujarlos sin librerías. */

type Punto = number[];

export interface Poligonos {
  features: { geometry: { type: string; coordinates?: unknown } }[];
}

function anillos({ type, coordinates }: Poligonos["features"][number]["geometry"]): Punto[][] {
  if (type === "Polygon") return coordinates as Punto[][];
  if (type === "MultiPolygon") return (coordinates as Punto[][][]).flat();
  return [];
}

/**
 * Un trazo por figura, centrado en un lienzo de `ancho` × `alto`. Las longitudes se encogen
 * según la latitud para no deformar el mapa; a la escala de una ciudad basta con eso.
 */
export function trazarMapa(mapa: Poligonos, ancho: number, alto: number, margen = 0): string[] {
  const figuras = mapa.features.map((f) => anillos(f.geometry));
  const puntos = figuras.flat(2);
  if (puntos.length === 0) return [];
  const latitudes = puntos.map((p) => p[1]);
  const [sur, norte] = [Math.min(...latitudes), Math.max(...latitudes)];
  const factor = Math.cos((((sur + norte) / 2) * Math.PI) / 180);
  const equis = puntos.map((p) => p[0] * factor);
  const [oeste, este] = [Math.min(...equis), Math.max(...equis)];
  const escala = Math.min(
    (ancho - 2 * margen) / (este - oeste || 1),
    (alto - 2 * margen) / (norte - sur || 1),
  );
  const x0 = (ancho - (este - oeste) * escala) / 2;
  const y0 = (alto - (norte - sur) * escala) / 2;
  const redondo = (n: number) => Math.round(n * 10) / 10;

  return figuras.map((figura) =>
    figura
      .map((anillo) => {
        const vertices = anillo.map(
          ([lon, lat]) => `${redondo(x0 + (lon * factor - oeste) * escala)} ${redondo(y0 + (norte - lat) * escala)}`,
        );
        // Sin vértices repetidos tras redondear.
        return `M${vertices.filter((v, i) => v !== vertices[i - 1]).join("L")}Z`;
      })
      .join(""),
  );
}
