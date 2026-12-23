import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { sharedLists } from "@/lib/db/schema";
import { getComparedTitles } from "@/lib/compared-titles";
import { getListComparison } from "@/lib/list-compare";
import { createClient } from "@/lib/supabase/server";
import { CompareStage } from "@/components/compare/CompareStage";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { FullRowGrid } from "@/components/lists/FullRowGrid";
import { SeenItemCard } from "@/components/lists/SeenItemCard";
import { StageTitle } from "@/components/ui/stage-title";

export const metadata: Metadata = { title: "Comparar gustos" };

// Comparar gustos entre los miembros de UNA lista, solo sobre sus títulos.
// Es la versión con sentido de las viejas "estadísticas de pareja": aquí
// está claro con quién comparas y sobre qué. Todo lo que se muestra ya era
// visible para los miembros (ver lib/visibility.ts).
export default async function CompareListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: listId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [list, comparison] = await Promise.all([
    db.query.sharedLists.findFirst({ where: eq(sharedLists.id, listId) }),
    getListComparison(listId),
  ]);
  const { members, items, rows, shared, agreements, summaries } = comparison;
  // Solo miembros que aceptaron: los demás no saben que la lista existe
  if (!list || !members.some((m) => m.userId === user.id)) notFound();

  const titles = await getComparedTitles(rows);

  const head = (
    <>
      <Link href={`/lists/${listId}`} className="inline-block text-sm text-muted-foreground hover:text-foreground">
        ← {list.title}
      </Link>
      <StageTitle title="Comparar gustos" />
      {shared.length > 0 ? (
        <div className="space-y-2 pt-2">
          <p>
            Coinciden en{" "}
            <b className="text-primary">
              {agreements} de {shared.length}
            </b>{" "}
            <span className="text-muted-foreground">que calificaron dos o más</span>
          </p>
          <div className="h-1.5 bg-foreground/15">
            <div className="h-full bg-primary" style={{ width: `${(agreements / shared.length) * 100}%` }} />
          </div>
        </div>
      ) : (
        <p className="max-w-[68ch] font-sans text-[15px] text-foreground/75">
          {items.length > 0
            ? "Cuando dos califiquen el mismo título, aquí verán en qué coinciden."
            : "Esta lista todavía no tiene títulos para comparar."}
        </p>
      )}
    </>
  );

  return (
    <main className="flex w-full flex-1 flex-col overflow-x-clip animate-in fade-in duration-300">
      {titles.length === 0 ? (
        <div className="space-y-4 px-[var(--gutter)] pt-8">{head}</div>
      ) : (
        <>
          <CompareStage
            titles={titles}
            head={head}
            members={members.map(({ userId, username, avatarUrl }) => {
              const { rated, average } = summaries.get(userId)!;
              return {
                userId,
                username,
                avatarUrl,
                isViewer: userId === user.id,
                summary: `${rated} de ${items.length}${average === null ? "" : `, promedio ★ ${average.toFixed(1)}`}`,
              };
            })}
          />
          <section className="space-y-8 px-[var(--gutter)] py-14">
            <h2 className={sectionTitleClass}>Título por título</h2>
            <FullRowGrid
              items={titles}
              maxPerRow={3}
              className="gap-x-[3vw] gap-y-8"
              renderItem={(title) => (
                <SeenItemCard
                  item={title}
                  ratings={members
                    .filter(({ userId }) => userId in title.stars)
                    .map(({ userId, username }) => ({
                      userId,
                      username,
                      stars: Number(title.stars[userId].toFixed(1)),
                      review: null,
                    }))}
                >
                  <p className="text-xs text-muted-foreground">{title.verdict}</p>
                </SeenItemCard>
              )}
            />
          </section>
        </>
      )}
    </main>
  );
}
