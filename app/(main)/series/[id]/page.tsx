import type { Metadata } from "next";
import { CastSheet } from "@/components/media/CastSheet";
import { DetailHero } from "@/components/media/DetailHero";
import { synopsisClass } from "@/components/media/Stage";
import { WatchAndRate } from "@/components/media/WatchAndRate";
import { TrailerButton } from "@/components/media/TrailerButton";
import { ExpandableText } from "@/components/ui/expandable-text";
import { RateShortcut } from "@/components/ratings/RateShortcut";
import { eq, and, inArray, like } from "drizzle-orm";
import { ratingVisibleTo } from "@/lib/visibility";
import { notFound } from "next/navigation";
import {
  getTv,
  getPosterUrl,
  getBackdropUrl,
  getTvWatchProviders,
  getTvCredits,
  getSceneUrls, getTrailer,
} from "@/lib/tmdb";
import { db } from "@/lib/db";
import { mediaItems, ratings, profiles } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { RatingForm } from "@/components/ratings/RatingForm";
import { RatingTicket, TICKET_STAR_SIZE } from "@/components/ratings/RatingTicket";
import { ReviewSection } from "@/components/ratings/ReviewSection";
import { WatchProviders } from "@/components/movies/WatchProviders";
import { SeasonPicker } from "@/components/series/SeasonPicker";
import { AddToListButton } from "@/components/lists/AddToListButton";
import { getUserListsWithMedia } from "@/lib/lists";
import { getUserPlatformIds } from "@/lib/user-platforms";
import { StageTitle } from "@/components/ui/stage-title";
import { PageTint } from "@/components/layout/PageTint";
import { getPosterTint } from "@/lib/poster-tint";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const tv = await getTv(Number(id)).catch(() => null);
  if (!tv) notFound();
  return { title: tv.name };
}

export default async function SeriesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ season?: string }>;
}) {
  const { id } = await params;
  const { season } = await searchParams;
  const tvId = Number(id);
  if (Number.isNaN(tvId)) notFound();

  const [tv, watchProviders, cast, trailer, sceneUrls] = await Promise.all([
    getTv(tvId).catch(() => null),
    getTvWatchProviders(tvId).catch(() => null),
    getTvCredits(tvId).catch(() => []),
    getTrailer("tv", tvId).catch(() => null),
    getSceneUrls("tv", tvId).catch(() => []),
  ]);
  if (!tv) notFound();
  const topCast = cast.slice(0, 12);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Cada temporada es su propio media_item con externalId "{tvId}-s{n}".
  // Las traemos todas juntas para no hacer una query por temporada.
  const seasonMediaItems = await db.query.mediaItems.findMany({
    where: and(
      eq(mediaItems.type, "tv"),
      like(mediaItems.externalId, `${tvId}-s%`)
    ),
  });
  const seasonMediaItemIds = seasonMediaItems.map((m) => m.id);

  const seasonRatings = seasonMediaItemIds.length
    ? await db
        .select({
          id: ratings.id,
          stars: ratings.stars,
          review: ratings.review,
          createdAt: ratings.createdAt,
          userId: ratings.userId,
          mediaItemId: ratings.mediaItemId,
          username: profiles.username,
          displayName: profiles.displayName,
          avatarUrl: profiles.avatarUrl,
        })
        .from(ratings)
        .innerJoin(profiles, eq(ratings.userId, profiles.userId))
        // Privacidad: solo las tuyas y las de quienes comparten contigo una
        // lista con esta serie (ver lib/visibility.ts)
        .where(and(inArray(ratings.mediaItemId, seasonMediaItemIds), ratingVisibleTo(user?.id)))
    : [];

  const realSeasons = tv.seasons.filter((s) => s.season_number > 0);
  const requestedSeason = Number(season);
  const selectedSeasonNumber = realSeasons.some(
    (s) => s.season_number === requestedSeason
  )
    ? requestedSeason
    : realSeasons[0]?.season_number ?? 1;
  const selectedSeason = realSeasons.find(
    (s) => s.season_number === selectedSeasonNumber
  );
  const seasonExternalId = `${tvId}-s${selectedSeasonNumber}`;
  const seasonMediaItem = seasonMediaItems.find((m) => m.externalId === seasonExternalId);
  const seasonReviews = seasonRatings.filter((r) => r.mediaItemId === seasonMediaItem?.id);
  const myRating = seasonReviews.find((r) => r.userId === user?.id) ?? null;

  // En las listas se guarda la serie completa (externalId = tvId), no por temporada
  const myLists = user
    ? await getUserListsWithMedia(user.id, "tv", String(tvId))
    : [];
  const myPlatformIds = user ? await getUserPlatformIds(user.id) : [];

  const posterUrl = getPosterUrl(tv.poster_path);
  const tint = await getPosterTint(posterUrl);
  const backdropUrl = getBackdropUrl(tv.backdrop_path);
  const year = tv.first_air_date?.slice(0, 4);

  return (
    <>
      <PageTint tint={tint} />
      <DetailHero
        title={tv.name}
        soundtrackSource={{ kind: "tv", id: tvId }}
        backdropUrl={backdropUrl}
        sceneUrls={sceneUrls}
        posterUrl={posterUrl}
        head={
          <>
            <StageTitle title={tv.name} />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm text-muted-foreground">
              {year && <span>{year}</span>}
              <span>
                {tv.number_of_seasons} {tv.number_of_seasons === 1 ? "temporada" : "temporadas"}
              </span>
              {tv.vote_average > 0 && (
                <span className="font-medium text-primary">
                  ★ {tv.vote_average.toFixed(1)}
                  <span className="font-normal text-muted-foreground">/10</span>
                </span>
              )}
            </div>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {tv.genres.map((g) => (
            <span key={g.id} className="bg-popover px-2 py-0.5 text-xs">
              {g.name}
            </span>
          ))}
        </div>

        {tv.overview && (
          <ExpandableText
            text={tv.overview}
            className={synopsisClass}
          />
        )}

        {(trailer || user) && (
          <div className="flex flex-wrap items-start gap-2">
            {trailer && <TrailerButton trailer={trailer} title={tv.name} />}
            {user && (
            <>
            <AddToListButton
              lists={myLists}
              mediaType="tv"
              externalId={String(tvId)}
              title={tv.name}
              posterUrl={getPosterUrl(tv.poster_path, "w185")}
              metadata={{ overview: tv.overview, year }}
            />
            {/* Las series se califican por temporada: lleva a esa sección */}
            <RateShortcut href="#temporadas" stars={null} label="Calificar temporadas" />
            </>
            )}
          </div>
        )}
      </DetailHero>

      <main className="flex-1">
        <WatchAndRate
          id="temporadas"
          providers={
            <WatchProviders
              kind="tv"
              tmdbId={tvId}
              providers={watchProviders}
              title={tv.name}
              myPlatformIds={myPlatformIds}
            />
          }
          ticket={
            selectedSeason && (
              <>
                <SeasonPicker seasons={realSeasons} selected={selectedSeasonNumber} />
                <RatingTicket
                  heading={selectedSeason.name}
                  detail={[`${selectedSeason.episode_count} episodios`, selectedSeason.air_date?.slice(0, 4)]
                    .filter(Boolean)
                    .join(", ")}
                  posterUrl={getPosterUrl(selectedSeason.poster_path) ?? posterUrl}
                >
                  {user && (
                    <RatingForm
                      key={seasonExternalId} // solo reinicia el formulario al cambiar de temporada
                      mediaType="tv"
                      externalId={seasonExternalId}
                      title={`${tv.name} — ${selectedSeason.name}`}
                      posterUrl={getPosterUrl(selectedSeason.poster_path, "w185")}
                      metadata={{
                        tvId,
                        seasonNumber: selectedSeason.season_number,
                        overview: selectedSeason.overview,
                      }}
                      initialStars={myRating?.stars ?? 0}
                      initialReview={myRating?.review}
                      ratingId={myRating?.id}
                      starSize={TICKET_STAR_SIZE}
                    />
                  )}
                </RatingTicket>
              </>
            )
          }
          reviews={user && <ReviewSection reviews={seasonReviews} />}
        />
        <CastSheet cast={topCast} />
      </main>
    </>
  );
}
