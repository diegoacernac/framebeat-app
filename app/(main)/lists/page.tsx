import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { listItemProgress, listItems, listMembers, mediaItems, profiles, sharedLists } from "@/lib/db/schema";
import { acceptedMember } from "@/lib/lists";
import { getMediaHref } from "@/lib/media";
import { getPosterTint } from "@/lib/poster-tint";
import { InvitationCard } from "@/components/lists/InvitationCard";
import { Shelf, type ShelfItem } from "@/components/lists/Shelf";
import shelfStyles from "@/components/lists/shelf.module.css";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";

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
        })
        .from(listItems)
        .innerJoin(mediaItems, eq(listItems.mediaItemId, mediaItems.id))
        .where(inArray(listItems.listId, listIds))
        .orderBy(listItems.position)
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

  const shelfItems = await Promise.all(
    allItems.map(async ({ listId, mediaItemId, title, type, externalId, posterUrl }) => {
      const item: ShelfItem = {
        id: mediaItemId,
        title,
        type,
        href: getMediaHref(type, externalId),
        posterUrl,
        seen: completedByList[listId]?.has(mediaItemId) ?? false,
        tint: await getPosterTint(posterUrl),
      };
      return { listId, item };
    })
  );

  return (
    // data-wall: esta página usa la pared ámbar del videoclub (globals.css)
    <main data-wall className="w-full flex-1 pb-16 animate-in fade-in duration-300">
      <div className="space-y-6 px-[var(--gutter)] pt-6 sm:pt-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold leading-none sm:text-5xl">Mis listas</h1>
          <Button asChild size="lg">
            <Link href="/lists/new">Nueva lista</Link>
          </Button>
        </div>

        {invitations.length > 0 && (
          <section className="space-y-3">
            <SectionLabel as="h2">
              Invitaciones ({invitations.length})
            </SectionLabel>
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

        {lists.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Aún no tienes listas compartidas.
          </p>
        )}
      </div>

      {lists.map((list) => {
        const items = shelfItems.filter(({ listId }) => listId === list.id).map(({ item }) => item);
        const seenCount = items.filter((item) => item.seen).length;

        return (
          <section key={list.id} className="pt-8">
            {items.length > 0 ? (
              <Shelf items={items} />
            ) : (
              <p className="px-[var(--gutter)] pb-4 pt-16 text-sm text-muted-foreground">
                Estante vacío. Entra a la lista para añadir algo.
              </p>
            )}
            <Link href={`/lists/${list.id}`} className={`${shelfStyles.board} group block`}>
              <span className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h2 className="text-2xl font-extrabold leading-tight underline-offset-4 group-hover:underline">
                  {list.title}
                </h2>
                <span className="text-sm font-medium">
                  {items.length > 0 && `${seenCount} de ${items.length} vistas`}
                  {list.role === "member" && <span className="ml-3">Compartida contigo</span>}
                </span>
              </span>
              {list.description && (
                <span className="mt-0.5 line-clamp-1 font-sans text-sm">{list.description}</span>
              )}
            </Link>
          </section>
        );
      })}
    </main>
  );
}
