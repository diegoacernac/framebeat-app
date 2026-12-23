const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type TmdbMovieSearchResult = {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  overview: string;
  vote_average: number;
};

export type TmdbMovieDetail = TmdbMovieSearchResult & {
  backdrop_path: string | null;
  genres: { id: number; name: string }[];
  runtime: number;
  tagline: string | null;
};

type TmdbSearchResponse = {
  results: TmdbMovieSearchResult[];
};

export type TmdbSeason = {
  id: number;
  name: string;
  overview: string;
  air_date: string | null;
  episode_count: number;
  poster_path: string | null;
  season_number: number;
};

export type TmdbTvSearchResult = {
  id: number;
  name: string;
  first_air_date: string;
  poster_path: string | null;
  overview: string;
  vote_average: number;
};

export type TmdbTvDetail = TmdbTvSearchResult & {
  backdrop_path: string | null;
  genres: { id: number; name: string }[];
  number_of_seasons: number;
  seasons: TmdbSeason[];
};

type TmdbTvSearchResponse = {
  results: TmdbTvSearchResult[];
};

export async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", process.env.TMDB_API_KEY!);
  url.searchParams.set("language", "es-MX");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

// Los tamaños por defecto son los del uso más grande en pantallas retina:
// next/image los reduce a lo que ocupa cada imagen, pero no puede agrandarlos.
export function getPosterUrl(path: string | null, size: "w92" | "w185" | "w780" | "original" = "w780") {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

// Cambia el tamaño de una imagen de TMDB ya armada. Sirve sobre todo para los
// pósters guardados en la base, que están a 185 px y en grande se ven borrosos.
// Las portadas de álbum no son de TMDB y quedan igual.
export function resizeTmdbImage<Url extends string | null>(url: Url, size: `w${number}` | "original") {
  return (url?.replace(/\/t\/p\/\w+\//, `/t/p/${size}/`) ?? null) as Url extends string ? string : null;
}

export function getBackdropUrl(path: string | null, size: "w780" | "original" = "original") {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getProfileUrl(path: string | null, size: "w45" | "w185" | "original" = "w185") {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export type CastMember = {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
};

type CrewMember = {
  id: number;
  name: string;
  job: string;
};

// La misma respuesta trae reparto y equipo técnico: sacamos el director de ahí
export async function getMovieCredits(tmdbId: number) {
  const data = await tmdbFetch<{ cast: CastMember[]; crew: CrewMember[] }>(
    `/movie/${tmdbId}/credits`
  );
  return {
    cast: data.cast,
    directors: data.crew.filter((c) => c.job === "Director"),
  };
}

const COMPOSER_JOBS = ["Original Music Composer", "Music"];

// Datos para buscar la banda sonora: el título va en inglés porque así la
// publican casi siempre, y el compositor distingue la original de las versiones
export async function getSoundtrackInfo(kind: "movie" | "tv", id: number) {
  const data = await tmdbFetch<{
    title?: string;
    name?: string;
    release_date?: string;
    first_air_date?: string;
    credits: { crew: CrewMember[] };
  }>(`/${kind}/${id}`, { language: "en-US", append_to_response: "credits" });

  return {
    title: data.title ?? data.name ?? "",
    year: Number((data.release_date ?? data.first_air_date ?? "").slice(0, 4)),
    composers: data.credits.crew.filter((c) => COMPOSER_JOBS.includes(c.job)).map((c) => c.name),
  };
}

export async function getPopularMovies() {
  const data = await tmdbFetch<TmdbSearchResponse>("/movie/popular");
  return data.results;
}

export async function searchMovies(query: string) {
  if (!query.trim()) return [];
  const data = await tmdbFetch<TmdbSearchResponse>("/search/movie", { query });
  return data.results;
}

// Búsqueda (sin tildes, minúsculas) → estudio principal de la marca
const STUDIO_ALIASES: Record<string, { id: number; name: string }> = {
  disney: { id: 2, name: "Walt Disney Pictures" },
  "walt disney": { id: 2, name: "Walt Disney Pictures" },
  warner: { id: 174, name: "Warner Bros. Pictures" },
  "warner bros": { id: 174, name: "Warner Bros. Pictures" },
  universal: { id: 33, name: "Universal Pictures" },
  paramount: { id: 4, name: "Paramount Pictures" },
  dreamworks: { id: 521, name: "DreamWorks Animation" },
  "20th century": { id: 25, name: "20th Century Fox" },
  fox: { id: 25, name: "20th Century Fox" },
  columbia: { id: 5, name: "Columbia Pictures" },
  sony: { id: 34, name: "Sony Pictures" },
  illumination: { id: 6704, name: "Illumination" },
};

export type Studio = {
  id: number;
  name: string;
  total: number;
  results: TmdbMovieSearchResult[];
};

const normalizeName = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// ¿Lo que se buscó es un estudio? "marvel" → Marvel Studios, "pixar" →
// Pixar, "ghibli" → Studio Ghibli. search/movie solo mira títulos, por eso
// "marvel" no traía Avengers ni Iron Man.
// - Candidatos: compañías cuyo nombre contiene la búsqueda como palabra
//   completa (con 2-3 letras, como "dc", solo si el nombre es exactamente ese).
// - Entre los candidatos gana el que tiene más películas: "a24" devuelve dos
//   compañías con el mismo nombre y la primera no es la buena.
// - Hacen falta al menos 5 películas, para no mostrar productoras perdidas.
export async function findStudio(query: string): Promise<Studio | null> {
  const q = normalizeName(query);
  if (q.length < 2) return null;

  // Marcas grandes: la búsqueda de TMDB las entierra entre decenas de
  // filiales ("disney" devuelve 80 compañías y Walt Disney Pictures ni sale
  // entre las primeras 20). Para esas, el estudio principal va directo.
  const alias = STUDIO_ALIASES[q];
  const candidates = alias
    ? [alias]
    : (await tmdbFetch<{ results: { id: number; name: string }[] }>("/search/company", { query })).results
        .filter((c) => {
          const name = normalizeName(c.name);
          return q.length <= 3 ? name === q : ` ${name} `.includes(` ${q} `);
        })
        .slice(0, 3);
  if (candidates.length === 0) return null;

  const withMovies = await Promise.all(
    candidates.map(async (c) => {
      const movies = await tmdbFetch<TmdbSearchResponse & { total_results: number }>("/discover/movie", {
        with_companies: String(c.id),
        sort_by: "popularity.desc",
        "vote_count.gte": "20",
      });
      return { id: c.id, name: c.name, total: movies.total_results, results: movies.results };
    })
  );

  const best = withMovies.sort((a, b) => b.total - a.total)[0];
  return best && best.total >= 5 ? best : null;
}

export async function getMovie(id: number) {
  return tmdbFetch<TmdbMovieDetail>(`/movie/${id}`);
}

export type WatchProvider = {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  display_priority: number;
};

export type WatchProvidersByCountry = {
  link: string;
  flatrate?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
};

type TmdbWatchProvidersResponse = {
  results: Record<string, WatchProvidersByCountry>;
};

export function getProviderLogoUrl(logoPath: string | null, size: "w45" | "w92" = "w45") {
  if (!logoPath) return null;
  return `${TMDB_IMAGE_BASE}/${size}${logoPath}`;
}

export async function getMovieWatchProviders(
  movieId: number,
  country = "PE"
): Promise<WatchProvidersByCountry | null> {
  const data = await tmdbFetch<TmdbWatchProvidersResponse>(
    `/movie/${movieId}/watch/providers`
  );
  return data.results?.[country] ?? null;
}

// Qué cuenta como "tener dónde verla": suscripción, gratis, con anuncios,
// alquiler o compra. (TMDB: "|" = cualquiera de estos)
const ANY_MONETIZATION = "flatrate|free|ads|rent|buy";
// Talk shows (10767) y noticieros (10763) llenan las series populares sin ser
// "algo para ver juntos": los descartamos siempre
const TV_EXCLUDED_GENRES = "10767|10763";

// Descubrir películas o series con filtros. Las series se devuelven con la
// misma forma que las películas (title, release_date) para que la UI no
// tenga que distinguirlas.
export async function discoverMedia(filters: {
  kind?: "movie" | "tv";
  available?: boolean;
  providers?: number[];
  genres: string[];
  genreMatch?: "any" | "all";
  acclaimed?: boolean;
  decade?: string;
  runtime?: string;
  page?: number;
  people?: { id: number; department: string }[];
}) {
  const isTv = filters.kind === "tv";
  const params: Record<string, string> = {
    sort_by: "popularity.desc",
    "vote_count.gte": "80", // descartamos títulos muy desconocidos
    watch_region: "PE",
    page: String(filters.page ?? 1),
  };

  if (filters.available) {
    // Solo lo que tiene al menos una forma de verse en Perú
    params.with_watch_monetization_types = ANY_MONETIZATION;
  }
  if (filters.providers?.length) {
    //"|" en TMDB significa OR: disponible en Netflix o Disney o cualquiera que seleccionemos
    params.with_watch_providers = filters.providers.join("|");
  }
  if (filters.genres?.length) {
    // "|" = OR (cualquiera de los géneros), "," = AND (todos a la vez)
    params.with_genres = filters.genres.join(filters.genreMatch === "all" ? "," : "|");
  }
  if (isTv) params.without_genres = TV_EXCLUDED_GENRES;
  if (filters.acclaimed) {
    params["vote_average.gte"] = "7.5";
    params["vote_count.gte"] = "300"; // más votos = más confiable el score
  }

  // Décadas → rango de fechas (estreno en pelis, primera emisión en series)
  const DECADES: Record<string, [string, string]> = {
    "90s":   ["1990-01-01", "1999-12-31"],
    "2000s": ["2000-01-01", "2009-12-31"],
    "2010s": ["2010-01-01", "2019-12-31"],
    "2020s": ["2020-01-01", "2029-12-31"],
  };
  if (filters.decade && DECADES[filters.decade]) {
    const [gte, lte] = DECADES[filters.decade];
    const dateField = isTv ? "first_air_date" : "primary_release_date";
    params[`${dateField}.gte`] = gte;
    params[`${dateField}.lte`] = lte;
  }

  // Duración y personas: solo películas (TMDB no filtra series por persona)
  if (!isTv) {
    if (filters.runtime === "short")  params["with_runtime.lte"] = "90";
    if (filters.runtime === "normal") {
      params["with_runtime.gte"] = "91";
      params["with_runtime.lte"] = "130";
    }
    if (filters.runtime === "long")   params["with_runtime.gte"] = "131";
    if (filters.people?.length) {
      params.with_people = filters.people.map((p) => p.id).join("|");
      return discoverMoviesByPeople(params, filters.people, filters.page ?? 1);
    }
  }

  type Paged<T> = { results: T[]; total_pages: number; total_results: number };
  let results: TmdbMovieSearchResult[];
  let totalPages: number;
  let totalResults: number;

  if (isTv) {
    const data = await tmdbFetch<Paged<TmdbTvSearchResult>>("/discover/tv", params);
    results = data.results.map((tv) => ({
      id: tv.id,
      title: tv.name,
      release_date: tv.first_air_date,
      poster_path: tv.poster_path,
      overview: tv.overview,
      vote_average: tv.vote_average,
    }));
    totalPages = data.total_pages;
    totalResults = data.total_results;
  } else {
    const data = await tmdbFetch<Paged<TmdbMovieSearchResult>>("/discover/movie", params);
    results = data.results;
    totalPages = data.total_pages;
    totalResults = data.total_results;
  }

  // TMDB nunca deja pedir más de la página 500, aunque diga que hay más.
  return {
    results,
    totalPages: Math.min(totalPages, 500),
    totalResults,
  };
}

// Qué películas cuentan para una persona según su rol: si es director, solo
// las que dirigió (no las que produjo); si es actor, solo en las que actúa.
// Sin rol en la URL (links viejos con "undefined") usamos por lo que es
// conocida la persona según TMDB.
async function getPersonMovieIds(id: number, department: string) {
  const [data, role] = await Promise.all([
    tmdbFetch<{ cast: { id: number }[]; crew: { id: number; job: string }[] }>(
      `/person/${id}/movie_credits`
    ),
    department === "Directing" || department === "Acting"
      ? department
      : tmdbFetch<{ known_for_department: string }>(`/person/${id}`).then(
          (p) => p.known_for_department
        ),
  ]);
  department = role;
  if (department === "Directing") return data.crew.filter((c) => c.job === "Director").map((c) => c.id);
  if (department === "Acting") return data.cast.map((c) => c.id);
  return [...data.cast, ...data.crew].map((c) => c.id);
}

// with_people de TMDB incluye CUALQUIER crédito (Nolan como productor de
// "Batman vs Superman", por ejemplo). Traemos todas las páginas de esa
// búsqueda, dejamos solo las que coinciden con el rol de cada persona y
// paginamos nosotros. Las filmografías son cortas, así que son pocas páginas.
const PEOPLE_PAGE_SIZE = 20;
const PEOPLE_MAX_PAGES = 10;

async function discoverMoviesByPeople(
  params: Record<string, string>,
  people: { id: number; department: string }[],
  page: number
) {
  type Paged = { results: TmdbMovieSearchResult[]; total_pages: number };
  const [first, ...idLists] = await Promise.all([
    tmdbFetch<Paged>("/discover/movie", { ...params, page: "1" }),
    ...people.map((p) => getPersonMovieIds(p.id, p.department)),
  ]);
  const rest = await Promise.all(
    Array.from({ length: Math.min(first.total_pages, PEOPLE_MAX_PAGES) - 1 }, (_, i) =>
      tmdbFetch<Paged>("/discover/movie", { ...params, page: String(i + 2) })
    )
  );

  const allowed = new Set(idLists.flat());
  const seen = new Set<number>();
  const matches = [first, ...rest]
    .flatMap((d) => d.results)
    .filter((m) => allowed.has(m.id) && !seen.has(m.id) && seen.add(m.id));

  const start = (page - 1) * PEOPLE_PAGE_SIZE;
  return {
    results: matches.slice(start, start + PEOPLE_PAGE_SIZE),
    totalPages: Math.max(1, Math.ceil(matches.length / PEOPLE_PAGE_SIZE)),
    totalResults: matches.length,
  };
}

type TmdbVideo = {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  iso_639_1: string;
  iso_3166_1: string;
};

// Una versión del tráiler por idioma. El reproductor abre la primera y deja
// cambiar entre las demás.
export type TrailerVersion = {
  id: "latino" | "subtitulado" | "ingles" | "espana";
  label: string;
  youtubeKey: string;
  name: string;
  // Video en inglés: el reproductor pide a YouTube subtítulos en español
  // (solo aparecen si el video los tiene; casi nunca)
  wantsSubtitles: boolean;
};

export type Trailer = { versions: TrailerVersion[] };

// Orden de preferencia: la primera versión disponible es la que abre
const VERSION_ORDER: { id: TrailerVersion["id"]; label: string }[] = [
  { id: "latino", label: "Latino" },
  { id: "subtitulado", label: "Subtitulado" },
  { id: "ingles", label: "Inglés" },
  { id: "espana", label: "España" },
];

// De qué versión es un video: latino doblado, latino subtitulado (audio
// original con subtítulos latinos incrustados), inglés o España
function versionOf(v: TmdbVideo): TrailerVersion["id"] | null {
  if (v.iso_639_1 === "es") {
    if (v.iso_3166_1 === "ES") return "espana";
    return /subtitulad/i.test(v.name) ? "subtitulado" : "latino";
  }
  return v.iso_639_1 === "en" ? "ingles" : null;
}

// Tráileres de una película o serie (YouTube), uno por idioma: latino,
// subtitulado, inglés y España (los que existan). Dentro de cada idioma:
// tráiler antes que teaser y oficial antes que no.
// Series: se prefieren los de la temporada 1 (el de la temporada 8 adelanta
// la trama); los de la serie en general quedan como respaldo.
// TMDB solo devuelve los videos latinos si se piden con language=es-MX, así
// que se consultan aparte del resto (inglés y España).
export async function getTrailer(kind: "movie" | "tv", id: number): Promise<Trailer | null> {
  const fetchVideos = (path: string) =>
    Promise.all([
      tmdbFetch<{ results: TmdbVideo[] }>(path, { language: "es-MX" }),
      tmdbFetch<{ results: TmdbVideo[] }>(path, { language: "en-US", include_video_language: "en,es" }),
    ]).then(([latin, others]) => [...latin.results, ...others.results]);

  const [general, firstSeason] = await Promise.all([
    fetchVideos(`/${kind}/${id}/videos`),
    kind === "tv" ? fetchVideos(`/tv/${id}/season/1/videos`).catch(() => []) : Promise.resolve([]),
  ]);

  const fromFirstSeason = new Set(firstSeason.map((v) => v.key));
  const score = (v: TmdbVideo) =>
    (fromFirstSeason.has(v.key) ? 50 : 0) +
    (v.type === "Trailer" ? 20 : 0) +
    // "Review", "Spot", "Featurette"... a veces vienen marcados como Trailer
    (/tr[aá]iler/i.test(v.name) ? 5 : 0) +
    (v.official ? 3 : 0);

  // Series: fuera los tráilers de temporadas posteriores ("Temporada 8",
  // "Final Season"): adelantan la trama. Mejor sin versión latina que con spoilers.
  const laterSeason =
    // "Temporada 8", "Temporada #4", "Season 3", "T2", "Final Season", y "Game of
    // Thrones 6 | Trailer" (número suelto antes de un separador)
    /\b(temporada|season|t)\s*#?\s*0*([2-9]|\d{2,})\b|\s([2-9]|\d{2})\s*[|:–-]|final season|temporada final|[uú]ltima temporada/i;
  const allowed = (v: TmdbVideo) =>
    kind !== "tv" || fromFirstSeason.has(v.key) || !laterSeason.test(v.name);

  const best = new Map<TrailerVersion["id"], TmdbVideo>();
  for (const v of [...firstSeason, ...general]) {
    if (v.site !== "YouTube" || (v.type !== "Trailer" && v.type !== "Teaser") || !allowed(v)) continue;
    const version = versionOf(v);
    if (!version) continue;
    const current = best.get(version);
    if (!current || score(v) > score(current)) best.set(version, v);
  }

  const versions = VERSION_ORDER.filter((o) => best.has(o.id)).map((o) => {
    const v = best.get(o.id)!;
    return { id: o.id, label: o.label, youtubeKey: v.key, name: v.name, wantsSubtitles: o.id === "ingles" };
  });
  return versions.length ? { versions } : null;
}

const MAX_SCENES = 12;

// Imágenes apaisadas sin texto encima, las más votadas primero
export async function getSceneUrls(kind: "movie" | "tv", id: number): Promise<string[]> {
  const { backdrops } = await tmdbFetch<{ backdrops: { file_path: string }[] }>(`/${kind}/${id}/images`, {
    include_image_language: "null",
  });
  return backdrops
    .slice(0, MAX_SCENES)
    .map((backdrop) => getBackdropUrl(backdrop.file_path))
    .filter((url) => url !== null);
}

export async function getPopularTv() {
  const data = await tmdbFetch<TmdbTvSearchResponse>("/tv/popular");
  return data.results;
}

export async function searchTv(query: string) {
  if (!query.trim()) return [];
  const data = await tmdbFetch<TmdbTvSearchResponse>("/search/tv", { query });
  return data.results;
}

// TMDB deja en inglés varios géneros de series aunque se pidan en es-MX
// ("Sci-Fi & Fantasy", "Action & Adventure"). Los traducimos por id.
const TV_GENRES_ES: Record<number, string> = {
  10759: "Acción y aventura",
  16: "Animación",
  35: "Comedia",
  80: "Crimen",
  99: "Documental",
  18: "Drama",
  10751: "Familia",
  10762: "Infantil",
  9648: "Misterio",
  10763: "Noticias",
  10764: "Reality",
  10765: "Ciencia ficción y fantasía",
  10766: "Telenovela",
  10767: "Talk show",
  10768: "Bélica y política",
  37: "Western",
};

export async function getTv(id: number) {
  const tv = await tmdbFetch<TmdbTvDetail>(`/tv/${id}`);
  return {
    ...tv,
    genres: tv.genres.map((g) => ({ ...g, name: TV_GENRES_ES[g.id] ?? g.name })),
  };
}

export async function getTvCredits(tvId: number) {
  const data = await tmdbFetch<{ cast: CastMember[] }>(`/tv/${tvId}/credits`);
  return data.cast;
}

export async function getTvWatchProviders(tvId: number, country = "PE") : Promise<WatchProvidersByCountry | null> {
  const data = await tmdbFetch<TmdbWatchProvidersResponse>(`/tv/${tvId}/watch/providers`);
  return data.results?.[country] ?? null;
}

