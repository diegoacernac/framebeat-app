import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { listItemProgress, listItems, listMembers, mediaItems, profiles, sharedLists } from "@/lib/db/schema";
import { acceptedMember } from "@/lib/lists";
import { compareByYear, getMediaHref, getMediaYear } from "@/lib/media";
import { getFullScreenScene, type ListTitle } from "@/lib/list-scenes";
import { InvitationCard } from "@/components/lists/InvitationCard";
import { ListRoom } from "@/components/lists/ListRoom";
import { RoomIndex } from "@/components/lists/RoomIndex";
import roomStyles from "@/components/lists/rooms.module.css";
import { createClient } from "@/lib/supabase/server";
import { resizeTmdbImage } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";

export const metadata: Metadata = { title: "Mis listas" };

export default async function ListsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const lists = await db
    .select({
      id: sharedLists.id,
      title: sharedLists.title,
      description: sharedLists.description,
      role: listMembers.role,
      createdAt: sharedLists.createdAt,
    })
    .from(listMembers)
    .innerJoin(sharedLists, eq(listMembers.listId, sharedLists.id))
    .where(and(eq(listMembers.userId, user.id), acceptedMember));

  // Invitaciones que aún no respondes: solo título, quién invitó y cuántos
  // títulos tiene (el contenido se ve al aceptar)
  const invitations = await db
    .select({
      id: sharedLists.id,
      title: sharedLists.title,
      invitedBy: profiles.username,
      itemCount: sql<number>`(select count(*)::int from list_items li where li.list_id = ${sharedLists.id})`,
    })
    .from(listMembers)
    .innerJoin(sharedLists, eq(listMembers.listId, sharedLists.id))
    .leftJoin(profiles, eq(profiles.userId, sharedLists.ownerId))
    .where(and(eq(listMembers.userId, user.id), eq(listMembers.status, "pending")));

  const listIds = lists.map((l) => l.id);

  const allItems = listIds.length
    ? await db
        .select({
          listId: listItems.listId,
          mediaItemId: mediaItems.id,
          title: mediaItems.title,
          type: mediaItems.type,
          externalId: mediaItems.externalId,
          posterUrl: mediaItems.posterUrl,
          metadata: mediaItems.metadata,
        })
        .from(listItems)
        .innerJoin(mediaItems, eq(listItems.mediaItemId, mediaItems.id))
        .where(inArray(listItems.listId, listIds))
        .orderBy(asc(listItems.createdAt))
        .then((rows) => rows.map((row) => ({ ...row, year: getMediaYear(row.metadata) })).sort(compareByYear))
    : [];

  const allProgress = listIds.length
    ? await db
        .select({ listId: listItemProgress.listId, mediaItemId: listItemProgress.mediaItemId })
        .from(listItemProgress)
        .where(
          and(
            inArray(listItemProgress.listId, listIds),
            eq(listItemProgress.userId, user.id)
          )
        )
    : [];

  const completedByList = allProgress.reduce<Record<string, Set<string>>>((acc, p) => {
    (acc[p.listId] ??= new Set()).add(p.mediaItemId);
    return acc;
  }, {});

  const rooms = await Promise.all(
    lists.map(async (list) => {
      const items: ListTitle[] = allItems
        .filter((item) => item.listId === list.id)
        .map(({ mediaItemId, type, externalId, title, year, posterUrl }) => ({
          id: mediaItemId,
          type,
          externalId,
          href: getMediaHref(type, externalId),
          title,
          year,
          posterUrl: resizeTmdbImage(posterUrl, "w780"),
          seen: completedByList[list.id]?.has(mediaItemId) ?? false,
        }));
      const next = items.find((item) => !item.seen);
      const cover = next ?? items[0];
      return {
        ...list,
        items,
        nextTitle: next?.title ?? null,
        sceneUrl: cover ? await getFullScreenScene(cover) : null,
      };
    })
  );

  const pageHeading = (
    <div className="flex items-center justify-between gap-4 px-[var(--gutter)]">
      <h1 className="text-2xl font-extrabold">Mis listas</h1>
      <Button asChild size="lg">
        <Link href="/lists/new">Nueva lista</Link>
      </Button>
    </div>
  );
  // Con invitaciones pendientes, van antes que las listas
  const hasIntro = invitations.length > 0 || rooms.length === 0;

  return (
    <main
      data-rooms={rooms.length > 0 ? "" : undefined}
      className={`${roomStyles.rooms} w-full flex-1 animate-in fade-in duration-500`}
    >
      {hasIntro && (
        <div className={`${roomStyles.intro} space-y-6 py-6 sm:py-8`}>
          {pageHeading}
          {invitations.length > 0 && (
            <section className="space-y-3 px-[var(--gutter)]">
              <SectionLabel as="h2">Invitaciones ({invitations.length})</SectionLabel>
              <ul className="space-y-3">
                {invitations.map((inv) => (
                  <InvitationCard
                    key={inv.id}
                    listId={inv.id}
                    title={inv.title}
                    invitedBy={inv.invitedBy}
                    itemCount={inv.itemCount}
                  />
                ))}
              </ul>
            </section>
          )}
          {rooms.length === 0 && (
            <p className="px-[var(--gutter)] text-muted-foreground">Aún no tienes listas. Crea la primera.</p>
          )}
        </div>
      )}

      {rooms.map((room, i) => {
        const isFirst = i === 0 && !hasIntro;
        return (
          <ListRoom
            key={room.id}
            id={room.id}
            title={room.title}
            description={room.description}
            isSharedWithMe={room.role === "member"}
            items={room.items}
            nextTitle={room.nextTitle}
            sceneUrl={room.sceneUrl}
            isFirst={isFirst}
            isLast={i === rooms.length - 1}
          >
            {isFirst && <div className="absolute inset-x-0 top-6">{pageHeading}</div>}
          </ListRoom>
        );
      })}
      {rooms.length > 1 && <RoomIndex rooms={rooms.map(({ id, title }) => ({ id, title }))} />}
    </main>
  );
}
