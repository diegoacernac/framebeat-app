export type MediaType = "movie" | "album" | "tv";

// Los botones de calificar y de añadir guardan el año en metadata.year ("2014")
export function getMediaYear(metadata: unknown) {
  const year = Number((metadata as { year?: unknown } | null)?.year);
  return Number.isFinite(year) && year > 0 ? year : null;
}

// Por año de estreno, para que una saga quede en orden. Sin año van al final, en
// el orden en que se añadieron (sort es estable).
export function compareByYear(a: { year: number | null }, b: { year: number | null }) {
  return (a.year ?? Infinity) === (b.year ?? Infinity) ? 0 : (a.year ?? Infinity) - (b.year ?? Infinity);
}

// Ruta de la ficha según el tipo de media.
// Las reseñas de series son por temporada, con externalId "{tvId}-s{n}":
// esas van a /series/{tvId}?season={n}.
export function getMediaHref(type: MediaType, externalId: string) {
  if (type === "album") return `/albums/${externalId}`;
  if (type === "tv") {
    const season = externalId.match(/^(\d+)-s(\d+)$/);
    return season
      ? `/series/${season[1]}?season=${season[2]}`
      : `/series/${externalId}`;
  }
  return `/movies/${externalId}`;
}
