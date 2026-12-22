import { and, desc, eq, inArray } from "drizzle-orm";
import { toFullCover, type Album, type AlbumDetail } from "@/lib/apple-music";
import { db } from "@/lib/db";
import { mediaItems, userAlbums } from "@/lib/db/schema";

const isAlbum = (externalId: string) => and(eq(mediaItems.type, "album"), eq(mediaItems.externalId, externalId));

// La colección, con lo último que se guardó primero
export async function getUserAlbums(userId: string): Promise<Album[]> {
  const rows = await db
    .select({
      id: mediaItems.externalId,
      name: mediaItems.title,
      coverUrl: mediaItems.posterUrl,
      metadata: mediaItems.metadata,
    })
    .from(userAlbums)
    .innerJoin(mediaItems, eq(userAlbums.mediaItemId, mediaItems.id))
    .where(eq(userAlbums.userId, userId))
    .orderBy(desc(userAlbums.createdAt));

  return rows.map(({ id, name, coverUrl, metadata }) => {
    const { artist, year } = (metadata ?? {}) as Record<string, unknown>;
    return { id, name, artist: String(artist ?? ""), year: String(year ?? ""), coverUrl: toFullCover(coverUrl) };
  });
}

export async function hasUserAlbum(userId: string, albumId: string) {
  const rows = await db
    .select({ id: userAlbums.mediaItemId })
    .from(userAlbums)
    .innerJoin(mediaItems, eq(userAlbums.mediaItemId, mediaItems.id))
    .where(and(eq(userAlbums.userId, userId), isAlbum(albumId)))
    .limit(1);
  return rows.length > 0;
}

export async function addUserAlbum(userId: string, album: AlbumDetail) {
  const { id, name, artist, year, coverUrl, trackCount, appleMusicUrl } = album;
  await db
    .insert(mediaItems)
    .values({
      type: "album",
      externalId: id,
      title: name,
      posterUrl: coverUrl,
      metadata: { artist, year, trackCount, appleMusicUrl },
    })
    .onConflictDoNothing();
  // Aparte del insert: si el álbum ya existía, ese no devuelve nada
  const [{ mediaItemId }] = await db.select({ mediaItemId: mediaItems.id }).from(mediaItems).where(isAlbum(id));
  await db.insert(userAlbums).values({ userId, mediaItemId }).onConflictDoNothing();
}

export async function removeUserAlbum(userId: string, albumId: string) {
  await db
    .delete(userAlbums)
    .where(
      and(
        eq(userAlbums.userId, userId),
        inArray(userAlbums.mediaItemId, db.select({ id: mediaItems.id }).from(mediaItems).where(isAlbum(albumId)))
      )
    );
}
