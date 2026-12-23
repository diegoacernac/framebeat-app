import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StageTitle } from "@/components/ui/stage-title";
import { MyPlatforms } from "@/components/profile/MyPlatforms";
import { ProfileStage } from "@/components/profile/ProfileStage";
import { getAverageStars, RatingsByStars } from "@/components/profile/RatingsByStars";
import { RatingSummary } from "@/components/profile/RatingSummary";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { getProfileRatings, getProfileScenes } from "@/lib/profile-ratings";
import { createClient } from "@/lib/supabase/server";
import { getPlatformOptions, getUserPlatformIds } from "@/lib/user-platforms";
import { sharesAnyList } from "@/lib/visibility";

// Sale de la dirección y no de la base: no delata si ese perfil existe
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username.toLowerCase()}` };
}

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

  const ratings = await getProfileRatings(profile.userId, viewer.id);
  const screenRatings = ratings.filter((rating) => rating.type !== "album");
  const albumRatings = ratings.filter((rating) => rating.type === "album");

  const [scenes, platforms] = await Promise.all([
    getProfileScenes(screenRatings),
    isOwnProfile ? Promise.all([getPlatformOptions(), getUserPlatformIds(viewer.id)]) : null,
  ]);

  const head = (
    <>
      <StageTitle title={profile.displayName ?? profile.username} />
      <p className="flex items-center gap-3 text-muted-foreground">
        <Avatar className="size-10">
          {profile.avatarUrl && <AvatarImage src={profile.avatarUrl} alt="" />}
          <AvatarFallback>{profile.username.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        @{profile.username}
      </p>
      {profile.bio && <p className="max-w-[68ch] font-sans text-[15px]">{profile.bio}</p>}
      {!isOwnProfile && (
        <p className="border-l-2 border-primary/60 pl-3 text-xs text-muted-foreground">
          Solo ves lo que calificó de títulos que están en listas que compartes con esta persona.
        </p>
      )}
    </>
  );
  const summary =
    screenRatings.length > 0 ? (
      <RatingSummary screenRatings={screenRatings} albumCount={albumRatings.length} />
    ) : (
      <p className="text-muted-foreground">
        Aún no hay películas ni series calificadas.{" "}
        {isOwnProfile && (
          <Link href="/" className="text-primary underline-offset-4 hover:underline">
            Busca una para empezar
          </Link>
        )}
      </p>
    );

  return (
    // overflow-x-clip: en móvil los pósters van de borde a borde
    <div className="flex flex-1 flex-col overflow-x-clip animate-in fade-in duration-300">
      {scenes.length > 0 ? (
        <ProfileStage scenes={scenes} head={head}>
          {summary}
        </ProfileStage>
      ) : (
        <div className="space-y-6 px-[var(--gutter)] pt-8">
          {head}
          {summary}
        </div>
      )}

      <main className="flex flex-col gap-14 px-[var(--gutter)] py-10 min-[50rem]:py-16">
        {screenRatings.length > 0 && (
          <div className="space-y-8">
            <h2 className={sectionTitleClass}>Películas y series</h2>
            <RatingsByStars ratings={screenRatings} hasAnchors />
          </div>
        )}
        {albumRatings.length > 0 && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className={sectionTitleClass}>Álbumes</h2>
              <p className="text-muted-foreground">
                <span className="font-semibold text-primary">★ {getAverageStars(albumRatings)}</span> promedio
              </p>
            </div>
            <RatingsByStars ratings={albumRatings} shape="square" />
          </div>
        )}
        {platforms && <MyPlatforms options={platforms[0]} initialSelectedIds={platforms[1]} />}
      </main>
    </div>
  );
}
