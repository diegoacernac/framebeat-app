import type { Metadata } from "next";
import Link from "next/link";
import { CastSheet } from "@/components/media/CastSheet";
import { DetailHero } from "@/components/media/DetailHero";
import { synopsisClass } from "@/components/media/Stage";
import { WatchAndRate } from "@/components/media/WatchAndRate";
import { TrailerButton } from "@/components/media/TrailerButton";
import { ExpandableText } from "@/components/ui/expandable-text";
import { RateShortcut } from "@/components/ratings/RateShortcut";
import { eq, and } from "drizzle-orm";
import { ratingVisibleTo } from "@/lib/visibility";
import { notFound } from "next/navigation";
import { getMovie, getPosterUrl, getBackdropUrl, getMovieWatchProviders, getMovieCredits, getSceneUrls, getTrailer } from "@/lib/tmdb";
import { db } from "@/lib/db";
import { mediaItems, ratings, profiles } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { RatingForm } from "@/components/ratings/RatingForm";
import { RatingTicket, TICKET_STAR_SIZE } from "@/components/ratings/RatingTicket";
import { ReviewSection } from "@/components/ratings/ReviewSection";
import { WatchProviders } from "../../../../components/movies/WatchProviders";
import { AddToListButton } from "@/components/lists/AddToListButton";
import { getUserListsWithMedia } from "@/lib/lists";
import { getUserPlatformIds } from "@/lib/user-platforms";
import { getPersonDiscoverHref } from "@/lib/discover";
import { StageTitle } from "@/components/ui/stage-title";
import { PageTint } from "@/components/layout/PageTint";
import { getPosterTint } from "@/lib/poster-tint";

function formatRuntime(minutes: number) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovie(Number(id)).catch(() => null);
  if (!movie) notFound();
  return { title: movie.title };
}

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tmdbId = Number(id);
  if (Number.isNaN(tmdbId)) notFound();

  const [movie, watchProviders, credits, trailer, sceneUrls] = await Promise.all([
    getMovie(tmdbId).catch(() => null),
    getMovieWatchProviders(tmdbId).catch(() => null),
    getMovieCredits(tmdbId).catch(() => ({ cast: [], directors: [] })),
    getTrailer("movie", tmdbId).catch(() => null),
    getSceneUrls("movie", tmdbId).catch(() => []),
  ]);
  if (!movie) notFound();
  const topCast = credits.cast.slice(0, 12);
  const directors = credits.directors;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const mediaItem = await db.query.mediaItems.findFirst({
    where: and(
      eq(mediaItems.type, "movie"),
      eq(mediaItems.externalId, String(tmdbId))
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

  const myLists = user
    ? await getUserListsWithMedia(user.id, "movie", String(tmdbId))
    : [];
  const myPlatformIds = user ? await getUserPlatformIds(user.id) : [];

  const posterUrl = getPosterUrl(movie.poster_path);
  const tint = await getPosterTint(posterUrl);
  const backdropUrl = getBackdropUrl(movie.backdrop_path);
  const year = movie.release_date?.slice(0, 4);
  const runtime = formatRuntime(movie.runtime);

  return (
    <>
      <PageTint tint={tint} />
      <DetailHero
        title={movie.title}
        soundtrackSource={{ kind: "movie", id: tmdbId }}
        backdropUrl={backdropUrl}
        sceneUrls={sceneUrls}
        posterUrl={posterUrl}
        head={
          <>
            <StageTitle title={movie.title} />
            {movie.tagline && (
              <p className="hidden italic text-muted-foreground sm:block">{movie.tagline}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm text-muted-foreground">
              {year && <span>{year}</span>}
              {runtime && <span>{runtime}</span>}
              {movie.vote_average > 0 && (
                <span className="font-medium text-primary">
                  ★ {movie.vote_average.toFixed(1)}
                  <span className="font-normal text-muted-foreground">/10</span>
                </span>
              )}
            </div>
            {directors.length > 0 && (
              <p className="text-sm text-muted-foreground">
                <span className="hidden sm:inline">Dirigida por </span>
                <span className="sm:hidden">De </span>
                {directors.map((d, i) => (
                  <span key={d.id}>
                    {i > 0 && (i === directors.length - 1 ? " y " : ", ")}
                    <Link
                      href={getPersonDiscoverHref(d.id, d.name, "Directing")}
                      className="font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
                    >
                      {d.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {movie.genres.map((g) => (
            <span key={g.id} className="bg-popover px-2 py-0.5 text-xs">
              {g.name}
            </span>
          ))}
        </div>

        {movie.overview && (
          <ExpandableText
            text={movie.overview}
            className={synopsisClass}
          />
        )}

        {(trailer || user) && (
          <div className="flex flex-wrap items-start gap-2">
            {trailer && <TrailerButton trailer={trailer} title={movie.title} />}
            {user && (
            <>
            <AddToListButton
              lists={myLists}
              mediaType="movie"
              externalId={String(tmdbId)}
              title={movie.title}
              // Mismo tamaño que usa el buscador de la lista
              posterUrl={getPosterUrl(movie.poster_path, "w185")}
              metadata={{ overview: movie.overview, year }}
            />
            <RateShortcut href="#calificar" stars={userRating?.stars ?? null} />
            </>
            )}
          </div>
        )}
      </DetailHero>

      <main className="flex-1">
        <WatchAndRate
          id="calificar"
          providers={
            <WatchProviders
              kind="movie"
              tmdbId={tmdbId}
              providers={watchProviders}
              title={movie.title}
              myPlatformIds={myPlatformIds}
            />
          }
          ticket={
            <RatingTicket
              heading="Tu calificación"
              detail={[movie.title, year].filter(Boolean).join(", ")}
              posterUrl={posterUrl}
            >
              {user && (
                <RatingForm
                  mediaType="movie"
                  externalId={String(tmdbId)}
                  title={movie.title}
                  posterUrl={posterUrl}
                  metadata={{
                    overview: movie.overview,
                    year,
                    genres: movie.genres,
                  }}
                  initialStars={userRating?.stars ?? 0}
                  initialReview={userRating?.review}
                  ratingId={userRating?.id}
                  starSize={TICKET_STAR_SIZE}
                />
              )}
            </RatingTicket>
          }
          // Sin sesión no hay reseñas que mostrar: son privadas
          reviews={user && <ReviewSection reviews={allReviews} />}
        />
        <CastSheet cast={topCast} />
      </main>
    </>
  );
}
