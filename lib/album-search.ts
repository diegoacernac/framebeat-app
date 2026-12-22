import {
  COVER_VERSION_WORDS,
  lookupAlbums,
  normalize,
  searchCollections,
  searchSongs,
  toAlbum,
  type Album,
  type ItunesCollection,
} from "./apple-music";

const ALBUM_RESULTS = 25;
const SONG_RESULTS = 50;
const MAX_SONG_ALBUMS = 25;
const MAX_ALBUMS = 40;
// Con menos canciones es un sencillo o un EP
const FULL_ALBUM_TRACKS = 7;

// "American Idiot (Deluxe Edition)" y "Holiday - Single" → el nombre a secas
const getBaseName = (name: string) => normalize(name.replace(/\s*[([].*$|\s+-\s+(single|ep)$/gi, ""));

// Más puntos cuanto más se parece a lo escrito. Los homenajes, karaokes y
// canciones de cuna van al final, salvo que se busquen a propósito.
function scoreAlbum(album: ItunesCollection, query: string, isFromSongs: boolean) {
  const name = getBaseName(album.collectionName);
  const artist = normalize(album.artistName);
  const words = new Set(`${normalize(album.collectionName)} ${artist}`.split(" "));

  let score = 0;
  if (query.split(" ").every((word) => words.has(word))) score += 4;
  if (name === query || `${name} ${artist}` === query || `${artist} ${name}` === query) score += 3;
  if (artist === query) score += 3;
  // Apple ordena las canciones por popularidad: ahí salen los originales
  if (isFromSongs) score += 2;
  if (album.trackCount < FULL_ALBUM_TRACKS) score -= 3;
  if (COVER_VERSION_WORDS.test(album.collectionName) && !COVER_VERSION_WORDS.test(query)) score -= 6;
  return score;
}

// La búsqueda de álbumes de Apple omite muchos originales ("American Idiot"
// solo devuelve versiones de otros), pero la de canciones sí los encuentra. Se
// juntan las dos y, si se buscó un artista, también su discografía.
export async function searchAlbums(rawQuery: string): Promise<Album[]> {
  const term = rawQuery.trim();
  if (!term) return [];
  const query = normalize(term);

  const [collections, songs] = await Promise.all([
    searchCollections(term, ALBUM_RESULTS),
    // Es un complemento: si falla, quedan los resultados de álbumes
    searchSongs(term, SONG_RESULTS).catch(() => []),
  ]);

  const songAlbumIds = [...new Set(songs.flatMap((song) => song.collectionId ?? []))].slice(0, MAX_SONG_ALBUMS);
  const artistId = [...songs, ...collections].find((item) => normalize(item.artistName) === query)?.artistId;
  // Las canciones traen incompletos los datos de su álbum: se piden aparte
  const lookupIds = artistId ? [...songAlbumIds, artistId] : songAlbumIds;
  const looked = lookupIds.length > 0 ? await lookupAlbums(lookupIds).catch(() => []) : [];

  const albumsById = new Map([...looked, ...collections].map((album) => [album.collectionId, album]));
  const fromSongs = new Set(songAlbumIds);

  return [...albumsById.values()]
    .map((album) => ({ album, score: scoreAlbum(album, query, fromSongs.has(album.collectionId)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_ALBUMS)
    .map(({ album }) => toAlbum(album));
}
