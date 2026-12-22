// Catálogo público de Apple (iTunes Search API): no necesita clave y cada
// canción trae un fragmento de 30 segundos.
const ITUNES_API = "https://itunes.apple.com";
const APPLE_CHARTS = "https://rss.marketingtools.apple.com/api/v2";
const COUNTRY = "PE";
// Apple limita las consultas por minuto: el catálogo casi no cambia, así que
// guardamos cada respuesta un día
const REVALIDATE_SECONDS = 86400;

export type Album = {
  id: string;
  name: string;
  artist: string;
  year: string;
  coverUrl: string | null;
};

export type AlbumTrack = {
  id: string;
  number: number;
  name: string;
  durationMs: number;
  previewUrl: string | null;
};

export type AlbumDetail = Album & {
  trackCount: number;
  appleMusicUrl: string;
  tracks: AlbumTrack[];
};

export type ItunesCollection = {
  wrapperType: "collection";
  collectionId: number;
  artistId?: number;
  collectionName: string;
  artistName: string;
  releaseDate?: string;
  artworkUrl100?: string;
  trackCount: number;
  collectionViewUrl: string;
};

type ItunesTrack = {
  wrapperType: "track";
  trackId: number;
  trackNumber: number;
  trackName: string;
  trackTimeMillis?: number;
  previewUrl?: string;
};

type ItunesSong = {
  // Falta en algunos videos y canciones sueltas
  collectionId?: number;
  artistId?: number;
  artistName: string;
};

type ChartAlbum = {
  id: string;
  name: string;
  artistName: string;
  releaseDate?: string;
  artworkUrl100?: string;
};

async function appleFetch<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
  if (!res.ok) throw new Error(`Apple Music error: ${res.status}`);
  return res.json();
}

// Apple devuelve la portada en 100x100; el tamaño va en el nombre del archivo
function resizeCover(url: string | undefined, size: number) {
  return url?.replace(/\/\d+x\d+bb\.(\w+)$/, `/${size}x${size}bb.$1`) ?? null;
}

const COVER_SIZE = 1200;

// Las portadas ya guardadas pueden tener un tamaño menor
export const toFullCover = (url: string | null) => resizeCover(url ?? undefined, COVER_SIZE);

// "Interstellar (Original Motion Picture Soundtrack) [Expanded Edition]" →
// el nombre en grande y la edición aparte, en letra normal
export function splitAlbumName(name: string) {
  const editionStart = name.search(/\s[([]/);
  return editionStart > 0
    ? { title: name.slice(0, editionStart), edition: name.slice(editionStart + 1) }
    : { title: name, edition: null };
}

export function toAlbum(item: ItunesCollection): Album {
  return {
    id: String(item.collectionId),
    name: item.collectionName,
    artist: item.artistName,
    year: item.releaseDate?.slice(0, 4) ?? "",
    coverUrl: resizeCover(item.artworkUrl100, COVER_SIZE),
  };
}

async function searchCatalog<T>(entity: "album" | "song", term: string, limit: number) {
  const params = new URLSearchParams({ term, entity, country: COUNTRY, limit: String(limit) });
  const data = await appleFetch<{ results: T[] }>(`${ITUNES_API}/search?${params}`);
  return data.results;
}

export const searchCollections = (term: string, limit: number) =>
  searchCatalog<ItunesCollection>("album", term, limit);

export const searchSongs = (term: string, limit: number) => searchCatalog<ItunesSong>("song", term, limit);

// Acepta ids de álbumes y de artistas: de un artista devuelve su discografía
export async function lookupAlbums(ids: number[]) {
  const params = new URLSearchParams({ id: ids.join(","), entity: "album", country: COUNTRY, limit: "200" });
  const data = await appleFetch<{ results: (ItunesCollection | { wrapperType: "artist" })[] }>(
    `${ITUNES_API}/lookup?${params}`
  );
  return data.results.filter((result) => result.wrapperType === "collection");
}

export async function getTopAlbums(): Promise<Album[]> {
  const data = await appleFetch<{ feed: { results: ChartAlbum[] } }>(
    `${APPLE_CHARTS}/${COUNTRY.toLowerCase()}/music/most-played/20/albums.json`
  );
  return data.feed.results.map((album) => ({
    id: album.id,
    name: album.name,
    artist: album.artistName,
    year: album.releaseDate?.slice(0, 4) ?? "",
    coverUrl: resizeCover(album.artworkUrl100, COVER_SIZE),
  }));
}

export async function getAlbum(id: string): Promise<AlbumDetail | null> {
  if (!/^\d+$/.test(id)) return null;

  const params = new URLSearchParams({ id, entity: "song", country: COUNTRY });
  const { results } = await appleFetch<{ results: (ItunesCollection | ItunesTrack)[] }>(
    `${ITUNES_API}/lookup?${params}`
  );
  const collection = results.find((r) => r.wrapperType === "collection");
  if (!collection) return null;

  return {
    ...toAlbum(collection),
    trackCount: collection.trackCount,
    appleMusicUrl: collection.collectionViewUrl,
    tracks: results
      .filter((r) => r.wrapperType === "track")
      .map((track, i) => ({
        id: String(track.trackId),
        // Correlativo: en álbumes de varios discos trackNumber se repite
        number: i + 1,
        name: track.trackName,
        durationMs: track.trackTimeMillis ?? 0,
        previewUrl: track.previewUrl ?? null,
      })),
  };
}

export const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const SOUNDTRACK_WORDS = /soundtrack|score|motion picture|music from|banda sonora|original series/i;
export const COVER_VERSION_WORDS = /tribute|karaoke|piano|cover|inspired|arr\.|lullaby|lofi|lo-fi|8-bit|epic version/i;
const MIN_SCORE = 4;
const MIN_TRACKS = 4;

type SoundtrackQuery = { title: string; year: number; composers: string[] };

// Puntúa qué tan probable es que un álbum sea LA banda sonora y no una
// versión de otro artista o la de una secuela con nombre parecido
function scoreSoundtrack(album: ItunesCollection, { title, year, composers }: SoundtrackQuery) {
  const name = normalize(album.collectionName);
  const wanted = normalize(title);
  if (!wanted || !` ${name} `.includes(` ${wanted} `)) return 0;

  const byComposer = composers.some((c) => normalize(album.artistName).includes(normalize(c)));
  const sameYear = Math.abs(Number(album.releaseDate?.slice(0, 4)) - year) <= 1;
  const startsWithTitle = name.startsWith(wanted);
  // Con títulos comunes ("Drive", "Parasite") hay bandas sonoras de otras
  // películas: si nada más coincide, mejor no mostrar ninguna
  if (!byComposer && !(sameYear && startsWithTitle)) return 0;

  let score = 0;
  if (byComposer) score += 3;
  if (SOUNDTRACK_WORDS.test(album.collectionName)) score += 3;
  if (startsWithTitle) score += 1;
  if (sameYear) score += 2;
  if (COVER_VERSION_WORDS.test(album.collectionName)) score -= 4;
  if (album.trackCount < MIN_TRACKS) score -= 3;
  return score;
}

function pickSoundtrack(albums: ItunesCollection[], query: SoundtrackQuery) {
  return albums
    .map((album) => ({ album, score: scoreSoundtrack(album, query) }))
    .filter(({ score }) => score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)[0]?.album;
}

const SOUNDTRACK_SONGS = 50;

// La búsqueda de álbumes de Apple omite algunos originales ("Pulp Fiction")
// que la de canciones sí trae
async function searchSongAlbums(term: string) {
  const songs = await searchSongs(term, SOUNDTRACK_SONGS);
  const albumIds = [...new Set(songs.flatMap((song) => song.collectionId ?? []))];
  return albumIds.length > 0 ? lookupAlbums(albumIds) : [];
}

export async function findSoundtrack(query: SoundtrackQuery): Promise<AlbumDetail | null> {
  const terms = [
    `${query.title} soundtrack`,
    ...(query.composers[0] ? [`${query.title} ${query.composers[0]}`] : []),
  ];

  for (const term of terms) {
    const best = pickSoundtrack(await searchCollections(term, 25), query);
    if (best) return getAlbum(String(best.collectionId));
  }

  const fromSongs = pickSoundtrack(await searchSongAlbums(terms[0]), query);
  return fromSongs ? getAlbum(String(fromSongs.collectionId)) : null;
}

export function getAppleMusicSearchUrl(title: string) {
  return `https://music.apple.com/${COUNTRY.toLowerCase()}/search?${new URLSearchParams({ term: `${title} soundtrack` })}`;
}

export function formatTrackDuration(ms: number) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
