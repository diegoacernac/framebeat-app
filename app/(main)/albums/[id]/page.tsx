import Link from "next/link";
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
import { ReviewList } from "@/components/ratings/ReviewList";
import { Button } from "@/components/ui/button";
import { PageTint } from "@/components/layout/PageTint";
import { AlbumPlayer } from "@/components/media/AlbumPlayer";
import { AddToListButton } from "@/components/lists/AddToListButton";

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

  const [tint, myLists] = await Promise.all([
    getPosterTint(album.coverUrl),
    user ? getUserListsWithMedia(user.id, "album", id) : [],
  ]);
  const { name, artist, year, coverUrl, trackCount, appleMusicUrl } = album;

  return (
    <>
      <PageTint tint={tint} />
      <AlbumPlayer
        album={album}
        actions={
          <>
            <Button asChild variant="outline">
              <a href={appleMusicUrl} target="_blank" rel="noopener noreferrer">
                Abrir en Apple Music
              </a>
            </Button>
            {user && (
              <AddToListButton
                lists={myLists}
                mediaType="album"
                externalId={id}
                title={name}
                posterUrl={coverUrl}
                metadata={{ artist, year }}
              />
            )}
          </>
        }
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-8 sm:px-8 lg:max-w-page">
      {user ? (
        <section className="mt-10 space-y-4">
          <h2 className="text-xl font-semibold">Tu calificación</h2>
          <RatingForm
            mediaType="album"
            externalId={id}
            title={name}
            posterUrl={coverUrl}
            metadata={{ artist, year, trackCount, appleMusicUrl }}
            initialStars={userRating?.stars ?? 0}
            initialReview={userRating?.review}
            ratingId={userRating?.id}
          />
        </section>
      ) : (
        <p className="mt-10 text-sm text-muted-foreground">
          <Link href="/login" className="underline">
            Inicia sesión
          </Link>{" "}
          para calificar.
        </p>
      )}

      {/* Sin sesión no hay reseñas que mostrar: son privadas */}
      {user && (
        <section className="mt-10 space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Reseñas</h2>
            <p className="text-xs text-muted-foreground">
              Solo ves tus reseñas y las de quienes comparten contigo una lista con este título.
            </p>
          </div>
          <ReviewList reviews={allReviews} />
        </section>
      )}
      </main>
    </>
  );
}
