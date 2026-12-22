import { and, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MyPlatforms } from "@/components/profile/MyPlatforms";
import { ProfileRatingsTabs } from "@/components/profile/ProfileRatingsTabs";
import { db } from "@/lib/db";
import { mediaItems, profiles, ratings } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { getPlatformOptions, getUserPlatformIds } from "@/lib/user-platforms";
import { ratingVisibleTo, sharesAnyList } from "@/lib/visibility";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.username, username.toLowerCase()),
  });

  if (!profile) notFound();

  // Privacidad: tu perfil lo ves completo. El de otra persona solo existe si
  // comparten al menos una lista, y aun así solo muestra lo que calificó de
  // títulos que están en listas de los dos (ver lib/visibility.ts). Para el
  // resto, y sin sesión, es "no encontrado": ni siquiera se sabe si existe.
  const supabase = await createClient();
  const {
    data: { user: viewer },
  } = await supabase.auth.getUser();
  if (!viewer) notFound();
  const isOwnProfile = viewer.id === profile.userId;
  if (!isOwnProfile && !(await sharesAnyList(viewer.id, profile.userId))) notFound();

  const movieRatings = await db
    .select({
      stars: ratings.stars,
      title: mediaItems.title,
      posterUrl: mediaItems.posterUrl,
      externalId: mediaItems.externalId,
      metadata: mediaItems.metadata,
    })
    .from(ratings)
    .innerJoin(mediaItems, eq(ratings.mediaItemId, mediaItems.id))
    .where(
      and(eq(ratings.userId, profile.userId), eq(mediaItems.type, "movie"), ratingVisibleTo(viewer.id))
    )
    .orderBy(desc(ratings.createdAt));

  const albumRatings = await db
    .select({
      stars: ratings.stars,
      title: mediaItems.title,
      posterUrl: mediaItems.posterUrl,
      externalId: mediaItems.externalId,
      metadata: mediaItems.metadata,
    })
    .from(ratings)
    .innerJoin(mediaItems, eq(ratings.mediaItemId, mediaItems.id))
    .where(
      and(eq(ratings.userId, profile.userId), eq(mediaItems.type, "album"), ratingVisibleTo(viewer.id))
    )
    .orderBy(desc(ratings.createdAt));

  const platforms = isOwnProfile
    ? await Promise.all([getPlatformOptions(), getUserPlatformIds(viewer.id)])
    : null;

  // El año lo guardan todos los botones de calificar en metadata.year
  const withYear = (rows: typeof movieRatings) =>
    rows.map(({ metadata, ...row }) => ({
      ...row,
      year: String((metadata as { year?: unknown } | null)?.year ?? "") || null,
    }));

  const initials = profile.username.slice(0, 2).toUpperCase();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-8 lg:max-w-page animate-in fade-in duration-300">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {profile.avatarUrl && (
            <AvatarImage src={profile.avatarUrl} alt={profile.username} />
          )}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-semibold">
            {profile.displayName ?? profile.username}
          </h1>
          <p className="text-muted-foreground">@{profile.username}</p>
        </div>
      </div>
      {profile.bio && <p className="max-w-[68ch] font-sans text-[15px]">{profile.bio}</p>}

      {!isOwnProfile && (
        <p className="border-l-2 border-primary/60 pl-3 text-xs text-muted-foreground">
          Solo ves lo que calificó de títulos que están en listas que compartes con esta persona.
        </p>
      )}

      {platforms && <MyPlatforms options={platforms[0]} initialSelectedIds={platforms[1]} />}

      <ProfileRatingsTabs
        movieRatings={withYear(movieRatings)}
        albumRatings={withYear(albumRatings)}
      />
    </main>
  );
}
