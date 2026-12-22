import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { mediaItems, ratings } from "@/lib/db/schema";
import { getStageTitle } from "@/lib/featured";
import { getMediaHref, getMediaYear, type MediaType } from "@/lib/media";
import type { PosterTint } from "@/lib/poster-tint";
import { resizeTmdbImage } from "@/lib/tmdb";
import { ratingVisibleTo } from "@/lib/visibility";

export type ProfileRating = {
  type: MediaType;
  externalId: string;
  href: string;
  title: string;
  year: number | null;
  posterUrl: string | null;
  stars: number;
};

export type ProfileScene = {
  key: string;
  href: string;
  title: string;
  stars: number;
  imageUrl: string;
  posterUrl: string;
  tint: PosterTint | null;
};

// Los que llenan la tira de cine en web
const SCENE_COUNT = 8;

// Lo que calificó una persona, lo último primero, solo hasta donde quien mira
// puede ver (ver lib/visibility.ts)
export async function getProfileRatings(authorId: string, viewerId: string): Promise<ProfileRating[]> {
  const rows = await db
    .select({
      type: mediaItems.type,
      externalId: mediaItems.externalId,
      title: mediaItems.title,
      posterUrl: mediaItems.posterUrl,
      metadata: mediaItems.metadata,
      stars: ratings.stars,
    })
    .from(ratings)
    .innerJoin(mediaItems, eq(ratings.mediaItemId, mediaItems.id))
    .where(and(eq(ratings.userId, authorId), ratingVisibleTo(viewerId)))
    .orderBy(desc(ratings.updatedAt));

  return rows.map(({ metadata, ...row }) => ({
    ...row,
    posterUrl: resizeTmdbImage(row.posterUrl, "w780"),
    href: getMediaHref(row.type, row.externalId),
    year: getMediaYear(metadata),
  }));
}

// Escenas de lo mejor calificado, para la portada del perfil. A igual nota va
// primero lo más reciente (sort es estable).
export async function getProfileScenes(screenRatings: ProfileRating[]): Promise<ProfileScene[]> {
  const bestFirst = [...screenRatings].sort((a, b) => b.stars - a.stars);

  // Las temporadas de una serie ("1399-s2") comparten imagen: cuenta la mejor
  const byTitle = new Map<string, ProfileRating>();
  for (const rating of bestFirst) {
    const key = `${rating.type}-${parseInt(rating.externalId, 10)}`;
    if (!byTitle.has(key)) byTitle.set(key, rating);
  }

  const scenes = await Promise.all(
    [...byTitle].slice(0, SCENE_COUNT).map(async ([key, { type, externalId, href, title, stars }]) => {
      const kind = type === "tv" ? "tv" : "movie";
      const stageTitle = await getStageTitle(kind, parseInt(externalId, 10)).catch(() => null);
      if (!stageTitle) return null;
      const { backdropUrl, posterUrl, tint } = stageTitle;
      return { key, href, title, stars, imageUrl: backdropUrl, posterUrl, tint };
    })
  );
  return scenes.filter((scene) => scene !== null);
}
