import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "../../../../lib/db";
import {
  listItemProgress,
  listItems,
  listMembers,
  mediaItems,
  profiles,
  ratings,
  sharedLists,
} from "@/lib/db/schema";
import { createClient } from "../../../../lib/supabase/server";
import { InviteMemberForm } from "@/components/lists/InviteMemberForm";
import { AddTile } from "@/components/lists/AddTile";
import { FullRowGrid } from "@/components/lists/FullRowGrid";
import { ListAddSection } from "@/components/lists/ListAddSection";
import { ListItemActions } from "@/components/lists/ListItemActions";
import { ListItemTile } from "@/components/lists/ListItemTile";
import { SeenItemCard } from "@/components/lists/SeenItemCard";
import { DeleteListButton } from "@/components/lists/DeleteListButton";
import { PlusIcon, ScalesIcon, UserPlusIcon } from "@phosphor-icons/react/dist/ssr";
import { ListStage } from "@/components/lists/ListStage";
import { SeenProgress } from "@/components/lists/SeenProgress";
import { FullSection, sectionTitleClass } from "@/components/layout/FullSection";
import { getListScenes, type ListTitle } from "@/lib/list-scenes";
import { resizeTmdbImage } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import { AnchorLink } from "@/components/ui/anchor-link";
import { Button } from "@/components/ui/button";
import { compareByYear, getMediaHref, getMediaYear } from "@/lib/media";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StageTitle } from "@/components/ui/stage-title";

// Hasta aquí el mural lleva además el cuadro de añadir
const FEW_TITLES = 2;

// Con pocos títulos, menos por fila: así el mural llena la pantalla sin
// recortar de más las escenas
function getWallRowSize(count: number) {
  if (count === 4) return 2;
  return count <= 6 ? 3 : 4;
}

export default async function ListDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: listId } = await params;
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Con la invitación pendiente todavía no se ve la lista
  const membership = await db.query.listMembers.findFirst({
    where: and(
      eq(listMembers.listId, listId),
      eq(listMembers.userId, user.id),
      eq(listMembers.status, "accepted")
    ),
  });
  if (!membership) notFound();

  const list = await db.query.sharedLists.findFirst({
    where: eq(sharedLists.id, listId),
  });
  if (!list) notFound();

  const members = await db
    .select({
      userId: listMembers.userId,
      role: listMembers.role,
      status: listMembers.status,
      username: profiles.username,
      avatarUrl: profiles.avatarUrl,
    })
    .from(listMembers)
    .innerJoin(profiles, eq(listMembers.userId, profiles.userId))
    .where(eq(listMembers.listId, listId));

  const items = await db
    .select({
      listItemId: listItems.id,
      mediaItemId: mediaItems.id,
      title: mediaItems.title,
      posterUrl: mediaItems.posterUrl,
      mediaType: mediaItems.type,
      externalId: mediaItems.externalId,
      position: listItems.position,
      metadata: mediaItems.metadata,
    })
    .from(listItems)
    .innerJoin(mediaItems, eq(listItems.mediaItemId, mediaItems.id))
    .where(eq(listItems.listId, listId))
    // Orden estable: sin orderBy, Postgres puede devolverlos en cualquier orden
    .orderBy(asc(listItems.createdAt))
    .then((rows) => rows.map((row) => ({ ...row, year: getMediaYear(row.metadata) })).sort(compareByYear));

  // Miembros que aceptaron, el dueño primero (cabecera y "Comparar gustos")
  const acceptedMembers = members
    .filter((m) => m.status === "accepted")
    .sort((a, b) => (a.role === "owner" ? -1 : b.role === "owner" ? 1 : 0));

  // Privacidad: solo se muestran calificaciones de quienes ya aceptaron
  const memberUserIds = members.filter((m) => m.status === "accepted").map((m) => m.userId);
  const mediaItemIds = items.map((i) => i.mediaItemId);

  const allRatings = mediaItemIds.length && memberUserIds.length
    ? await db
      .select({
        mediaItemId: ratings.mediaItemId,
        userId: ratings.userId,
        stars: ratings.stars,
        review: ratings.review,
        username: profiles.username,
      })
      .from(ratings)
      .innerJoin(profiles, eq(ratings.userId, profiles.userId))
      .where(
        and(
          inArray(ratings.mediaItemId, mediaItemIds),
          inArray(ratings.userId, memberUserIds)
        )
      )
    : [];

  const progressRows = mediaItemIds.length
    ? await db
      .select()
      .from(listItemProgress)
      .where(
        and(
          eq(listItemProgress.listId, listId),
          eq(listItemProgress.userId, user.id),
          inArray(listItemProgress.mediaItemId, mediaItemIds)
        )
      )
    : [];

  // "movie:123": para marcar ✓ lo que ya está en los buscadores y sugerencias
  const existingKeys = items.map((i) => `${i.mediaType}:${i.externalId}`);

  // "Vista" es por usuario: cada uno ve sus propias pendientes
  const userId = user.id;
  const seenIds = new Set(progressRows.map((p) => p.mediaItemId));
  const listItemIds = new Map(items.map((i) => [i.mediaItemId, i.listItemId]));
  const titles: ListTitle[] = items.map(({ mediaItemId, mediaType, externalId, title, year, posterUrl }) => ({
    id: mediaItemId,
    type: mediaType,
    externalId,
    href: getMediaHref(mediaType, externalId),
    title,
    year,
    posterUrl: resizeTmdbImage(posterUrl, "w780"),
    seen: seenIds.has(mediaItemId),
  }));
  const scenes = await getListScenes(titles);
  const pendingScenes = scenes.filter((scene) => !scene.seen);
  const seenScenes = scenes.filter((scene) => scene.seen);
  // Si ya vio todo, el mural pasa a ser de lo visto
  const wallScenes = pendingScenes.length > 0 ? pendingScenes : seenScenes;
  const wallRowSize = getWallRowSize(wallScenes.length);
  // Una sola fila no se estira hasta llenar la pantalla: saldría enorme
  const isWallTall = wallScenes.length > wallRowSize;

  const averageStars =
    allRatings.length > 0 ? allRatings.reduce((sum, r) => sum + r.stars, 0) / allRatings.length : null;

  const getItemProps = (item: ListTitle) => {
    const itemRatings = allRatings.filter((r) => r.mediaItemId === item.id);
    return {
      ratings: itemRatings,
      children: (
        <ListItemActions
          listId={listId}
          listItemId={listItemIds.get(item.id)!}
          item={item}
          myStars={itemRatings.find((r) => r.userId === userId)?.stars}
        />
      ),
    };
  };

  const head = (
    <>
      <Link href="/lists" className="inline-block text-sm text-muted-foreground hover:text-foreground">
        ← Mis listas
      </Link>
      <StageTitle title={list.title} />
      {list.description && (
        <p className="line-clamp-2 max-w-[68ch] font-sans text-[15px] text-foreground/75">{list.description}</p>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
        <span className="flex -space-x-1.5">
          {acceptedMembers.slice(0, 4).map((m) => (
            <Avatar key={m.userId} className="size-7 ring-2 ring-background">
              {m.avatarUrl && <AvatarImage src={m.avatarUrl} alt={`@${m.username}`} />}
              <AvatarFallback className="text-[10px]">{m.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
          ))}
        </span>
        <span className="font-medium text-foreground">
          @{acceptedMembers[0]?.username}
          {acceptedMembers.length > 1 && ` y ${acceptedMembers.length - 1} más`}
        </span>
        {averageStars !== null && <span className="text-primary">★ {averageStars.toFixed(1)}</span>}
      </div>
      <SeenProgress items={titles} />
    </>
  );
  const actions = (
    <>
      {/* Comparar gustos va en su propia vista; solo con 2+ miembros */}
      {acceptedMembers.length >= 2 && (
        <Button variant="outline" size="lg" asChild>
          <Link href={`/lists/${listId}/comparar`}>
            <ScalesIcon size={16} /> Comparar gustos
          </Link>
        </Button>
      )}
      <Button variant="outline" size="lg" asChild>
        <AnchorLink href="#anadir">
          <PlusIcon size={16} /> Añadir
        </AnchorLink>
      </Button>
      <Button variant="ghost" size="lg" asChild>
        <AnchorLink href="#miembros">
          <UserPlusIcon size={16} /> Invitar
        </AnchorLink>
      </Button>
    </>
  );

  return (
    // overflow-x-clip: los pósters van de borde a borde
    <main className="flex w-full flex-1 flex-col overflow-x-clip animate-in fade-in duration-300">
      {scenes.length > 0 ? (
        <ListStage scenes={scenes} head={head}>
          {actions}
        </ListStage>
      ) : (
        <div className="space-y-4 px-[var(--gutter)] pt-8">
          {head}
          <div className="flex flex-wrap gap-2">{actions}</div>
        </div>
      )}

      {scenes.length > 0 && (
        <FullSection id="por-ver" fillsScreen={isWallTall} className="gap-6 py-10">
          <h2 className={cn(sectionTitleClass, "px-[var(--gutter)]")}>
            {pendingScenes.length > 0 ? "Por ver" : "¡Ya viste todo!"}
          </h2>
          <FullRowGrid
            items={wallScenes}
            maxPerRow={wallRowSize}
            className={isWallTall ? "min-[50rem]:flex-1 min-[50rem]:auto-rows-[minmax(13rem,1fr)]" : "min-[50rem]:auto-rows-[42svh]"}
            lastTile={wallScenes.length <= FEW_TITLES && <AddTile />}
            renderItem={(scene) => <ListItemTile item={scene} {...getItemProps(scene)} />}
          />
          {pendingScenes.length > 0 && seenScenes.length > 0 && (
            <div className="space-y-4 px-[var(--gutter)] pt-2">
              <h3 className="text-xl font-bold">Vistas</h3>
              <FullRowGrid
                items={seenScenes}
                maxPerRow={3}
                className="gap-x-[3vw] gap-y-6"
                renderItem={(scene) => <SeenItemCard item={scene} {...getItemProps(scene)} />}
              />
            </div>
          )}
        </FullSection>
      )}

      <FullSection id="anadir" className="gap-6 py-10">
        <ListAddSection listId={listId} existingKeys={existingKeys} />
      </FullSection>

      <section
        id="miembros"
        className="grid gap-6 px-[var(--gutter)] py-14 min-[50rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[50rem]:gap-[4vw]"
      >
        <h2 className={sectionTitleClass}>Quiénes la ven</h2>
        <div className="space-y-6">
          <ul className="space-y-2.5">
            {members.map((m) => (
              <li key={m.userId} className="flex items-center gap-3 text-sm">
                <Avatar className="size-8">
                  {m.avatarUrl && <AvatarImage src={m.avatarUrl} alt={m.username} />}
                  <AvatarFallback className="text-xs">{m.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                {/* Pendiente: aún no comparten la lista, su perfil no es visible */}
                {m.status === "accepted" ? (
                  <Link href={`/u/${m.username}`} className="min-w-0 flex-1 truncate hover:underline">
                    @{m.username}
                    {m.userId === userId && <span className="text-muted-foreground"> (tú)</span>}
                  </Link>
                ) : (
                  <span className="min-w-0 flex-1 truncate text-muted-foreground">@{m.username}</span>
                )}
                {m.role === "owner" && (
                  <span className="shrink-0 border px-1.5 py-0.5 text-[11px] text-muted-foreground">Dueño</span>
                )}
                {m.status === "pending" && (
                  <span className="shrink-0 border border-primary/40 px-1.5 py-0.5 text-[11px] text-primary">Pendiente</span>
                )}
              </li>
            ))}
          </ul>
          <InviteMemberForm listId={listId} />
          {membership.role === "owner" && <DeleteListButton listId={listId} title={list.title} />}
        </div>
      </section>
    </main>
  );
}
