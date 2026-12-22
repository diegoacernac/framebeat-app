"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { PageTint } from "@/components/layout/PageTint";
import { Filmstrip } from "@/components/media/Filmstrip";
import { Projection } from "@/components/media/Projection";
import { Stage } from "@/components/media/Stage";
import { Stars } from "@/components/ratings/Stars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRestorableState } from "@/hooks/useRestorableState";
import type { ComparedTitle } from "@/lib/compared-titles";

export type ComparedMember = {
  userId: string;
  username: string;
  avatarUrl: string | null;
  isViewer: boolean;
  // "7 de 12, promedio ★ 4.1"
  summary: string;
};

// Portada de "Comparar gustos": un título de la lista y qué le puso cada uno.
// Abre con el que más divide; la tira cambia de título.
export function CompareStage({
  titles,
  members,
  head,
}: {
  titles: ComparedTitle[];
  members: ComparedMember[];
  head: ReactNode;
}) {
  const { value: activeId, setValue: setActiveId } = useRestorableState("scene", titles[0].id);
  const active = titles.find(({ id }) => id === activeId) ?? titles[0];

  return (
    <>
      <PageTint tint={active.tint} />
      <Stage
        head={head}
        body={
          <>
            <div key={active.id} className="space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <p className="text-sm text-primary">{active.verdict}</p>
              <h2 className="text-2xl font-bold leading-tight">
                <Link href={active.href} className="underline-offset-4 hover:underline">
                  {active.title}
                </Link>
              </h2>
            </div>
            <ul className="divide-y divide-foreground/15 border-y border-foreground/15">
              {members.map(({ userId, username, avatarUrl, isViewer, summary }) => (
                <li key={userId} className="flex items-center gap-3 py-3">
                  <Avatar className="size-10">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
                    <AvatarFallback>{username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      @{username}
                      {isViewer && <span className="font-normal text-muted-foreground"> (tú)</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">{summary}</p>
                  </div>
                  {userId in active.stars ? (
                    <Stars value={active.stars[userId]} className="text-xl" />
                  ) : (
                    <span className="text-sm text-muted-foreground">Sin nota</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        }
        projection={
          <Projection
            title={active.title}
            frameUrl={active.imageUrl}
            sleeveUrl={active.posterUrl}
            isRecord={false}
            isSpinning={false}
          />
        }
        strip={
          <Filmstrip
            label="Títulos de la lista"
            isRecords={false}
            frames={titles.map((title) => ({
              key: title.id,
              imageUrl: title.imageUrl,
              label: `${title.title}: ${title.verdict}`,
              isActive: title === active,
              onSelect: () => setActiveId(title.id),
            }))}
          />
        }
      />
    </>
  );
}
