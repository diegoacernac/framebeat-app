import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { listItems, listMembers, mediaItems, sharedLists } from "@/lib/db/schema";
import type { DiscoverKind } from "@/lib/discover";
import { getPosterTint, type PosterTint } from "@/lib/poster-tint";
import { getSeenIds } from "@/lib/seen";
import { getBackdropUrl, getMovie, getPopularMovies, getPosterUrl, getTv } from "@/lib/tmdb";

export type FeaturedTitle = {
  kind: DiscoverKind;
  id: number;
  title: string;
  year: string;
  rating: number;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  tint: PosterTint | null;
  // Lista en la que está pendiente; null si es de los populares
  listTitle: string | null;
};

type TitleSource = {
  id: number;
  title: string;
  date: string | undefined;
  vote_average: number;
  overview: string;
  poster_path: string | null;
  backdrop_path?: string | null;
};

const FEATURED_COUNT = 10;

// null sin póster o sin imagen apaisada: la portada necesita las dos
async function toFeaturedTitle(
  kind: DiscoverKind,
  source: TitleSource,
  listTitle: string | null
): Promise<FeaturedTitle | null> {
  const posterUrl = getPosterUrl(source.poster_path);
  const backdropUrl = getBackdropUrl(source.backdrop_path ?? null);
  if (!posterUrl || !backdropUrl) return null;

  return {
    kind,
    id: source.id,
    title: source.title,
    year: source.date?.slice(0, 4) ?? "",
    rating: source.vote_average,
    overview: source.overview,
    posterUrl,
    backdropUrl,
    tint: await getPosterTint(posterUrl),
    listTitle,
  };
}

async function getTitleSource(kind: DiscoverKind, id: number): Promise<TitleSource> {
  if (kind === "movie") {
    const movie = await getMovie(id);
    return { ...movie, date: movie.release_date };
  }
  const tv = await getTv(id);
  return { ...tv, title: tv.name, date: tv.first_air_date };
}

// Un título suelto con lo que necesita una portada; null si no tiene imágenes
export async function getStageTitle(kind: DiscoverKind, id: number) {
  return toFeaturedTitle(kind, await getTitleSource(kind, id), null);
}

// Fisher-Yates: todos los órdenes tienen la misma probabilidad
function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

type SeenByKind = Record<DiscoverKind, Set<string>>;

// Lo que está en tus listas y aún no viste, al azar
async function getPendingTitles(userId: string, seen: SeenByKind) {
  const rows = await db
    .select({ kind: mediaItems.type, externalId: mediaItems.externalId, listTitle: sharedLists.title })
    .from(listItems)
    .innerJoin(mediaItems, eq(listItems.mediaItemId, mediaItems.id))
    .innerJoin(sharedLists, eq(listItems.listId, sharedLists.id))
    .innerJoin(
      listMembers,
      and(
        eq(listMembers.listId, listItems.listId),
        eq(listMembers.userId, userId),
        eq(listMembers.status, "accepted")
      )
    )
    .where(inArray(mediaItems.type, ["movie", "tv"]));

  // Un título puede estar en varias listas: cuenta una vez
  const pending = new Map<string, { kind: DiscoverKind; externalId: string; listTitle: string }>();
  for (const { kind, externalId, listTitle } of rows) {
    if (kind === "album" || seen[kind].has(externalId)) continue;
    const key = `${kind}-${externalId}`;
    if (!pending.has(key)) pending.set(key, { kind, externalId, listTitle });
  }

  const titles = await Promise.all(
    shuffle([...pending.values()]).slice(0, FEATURED_COUNT).map(({ kind, externalId, listTitle }) =>
      getTitleSource(kind, Number(externalId))
        .then((source) => toFeaturedTitle(kind, source, listTitle))
        .catch(() => null)
    )
  );
  return titles.filter((title) => title !== null);
}

// Portada de Inicio: tus pendientes y, si son pocos, populares que no has
// visto. Se sortean en cada carga para que no abra siempre con la misma.
export async function getFeaturedTitles(userId: string): Promise<FeaturedTitle[]> {
  const [seenMovies, seenSeries, popular] = await Promise.all([
    getSeenIds([userId], "movie"),
    getSeenIds([userId], "tv"),
    getPopularMovies().catch(() => []),
  ]);
  const pending = await getPendingTitles(userId, { movie: seenMovies, tv: seenSeries });

  const pendingMovieIds = new Set(pending.filter((t) => t.kind === "movie").map((t) => t.id));
  const unseenPopular = popular
    .filter((m) => m.backdrop_path && m.poster_path)
    .filter((m) => !seenMovies.has(String(m.id)) && !pendingMovieIds.has(m.id));
  const fillers = shuffle(unseenPopular).slice(0, FEATURED_COUNT - pending.length);
  const popularTitles = await Promise.all(
    fillers.map((movie) => toFeaturedTitle("movie", { ...movie, date: movie.release_date }, null))
  );

  return [...pending, ...popularTitles.filter((title) => title !== null)];
}
