import type { Metadata } from "next";
import { eq, and } from "drizzle-orm";
import { ratingVisibleTo } from "@/lib/visibility";
import { notFound } from "next/navigation";
import { getAlbum } from "@/lib/apple-music";
import { getPosterTint } from "@/lib/poster-tint";
import { getUserListsWithMedia } from "@/lib/lists";
import { db } from "@/lib/db";
import { mediaItems, ratings, profiles } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { RatingForm } from "@/components/ratings/RatingForm";
import { RateShortcut } from "@/components/ratings/RateShortcut";
import { RatingTicket, TICKET_STAR_SIZE } from "@/components/ratings/RatingTicket";
import { ReviewSection } from "@/components/ratings/ReviewSection";
import { Button } from "@/components/ui/button";
import { PageTint } from "@/components/layout/PageTint";
import { AlbumPlayer } from "@/components/media/AlbumPlayer";
import { SaveAlbumButton } from "@/components/music/SaveAlbumButton";
import { AddToListButton } from "@/components/lists/AddToListButton";
import { hasUserAlbum } from "@/lib/user-albums";

const RATE_ID = "calificar";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const album = await getAlbum(id).catch(() => null);
  if (!album) notFound();
  return { title: `${album.name}, ${album.artist}` };
}

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const album = await getAlbum(id).catch(() => null);
  if (!album) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const mediaItem = await db.query.mediaItems.findFirst({
    where: and(
      eq(mediaItems.type, "album"),
      eq(mediaItems.externalId, id)
    ),
  });

  let userRating = null;
  let allReviews: Array<{
    id: string;
    stars: number;
    review: string | null;
    createdAt: Date;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  }> = [];

  if (mediaItem) {
    const dbRatings = await db
      .select({
        id: ratings.id,
        stars: ratings.stars,
        review: ratings.review,
        createdAt: ratings.createdAt,
        userId: ratings.userId,
        username: profiles.username,
        displayName: profiles.displayName,
        avatarUrl: profiles.avatarUrl,
      })
      .from(ratings)
      .innerJoin(profiles, eq(ratings.userId, profiles.userId))
      // Privacidad: solo las tuyas y las de quienes comparten contigo una
      // lista con este título (ver lib/visibility.ts)
      .where(and(eq(ratings.mediaItemId, mediaItem.id), ratingVisibleTo(user?.id)));

    allReviews = dbRatings;
    if (user) {
      userRating = dbRatings.find((r) => r.userId === user.id) ?? null;
    }
  }

  const [tint, myLists, isSaved] = await Promise.all([
    getPosterTint(album.coverUrl),
    user ? getUserListsWithMedia(user.id, "album", id) : [],
    user ? hasUserAlbum(user.id, id) : false,
  ]);
  const { name, artist, year, coverUrl, trackCount, appleMusicUrl } = album;

  return (
    <>
      <PageTint tint={tint} />
      <AlbumPlayer
        album={album}
        rateId={RATE_ID}
        actions={
          <>
            {user && <SaveAlbumButton albumId={id} initialIsSaved={isSaved} />}
            <Button asChild variant="outline">
              <a href={appleMusicUrl} target="_blank" rel="noopener noreferrer">
                Abrir en Apple Music
              </a>
            </Button>
            {user && (
              <>
                <AddToListButton
                  lists={myLists}
                  mediaType="album"
                  externalId={id}
                  title={name}
                  posterUrl={coverUrl}
                  metadata={{ artist, year }}
                />
                <RateShortcut href={`#${RATE_ID}`} stars={userRating?.stars ?? null} />
              </>
            )}
          </>
        }
        ticket={
          <>
            <RatingTicket
              heading="Tu calificación"
              detail={[name, artist].join(", ")}
              posterUrl={coverUrl}
            >
              {user && (
                <RatingForm
                  mediaType="album"
                  externalId={id}
                  title={name}
                  posterUrl={coverUrl}
                  metadata={{ artist, year, trackCount, appleMusicUrl }}
                  initialStars={userRating?.stars ?? 0}
                  initialReview={userRating?.review}
                  ratingId={userRating?.id}
                  starSize={TICKET_STAR_SIZE}
                />
              )}
            </RatingTicket>
            {/* Sin sesión no hay reseñas que mostrar: son privadas */}
            {user && <ReviewSection reviews={allReviews} />}
          </>
        }
      />
    </>
  );
}
