"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ShuffleIcon } from "@phosphor-icons/react";
import { PageTint } from "@/components/layout/PageTint";
import { Filmstrip } from "@/components/media/Filmstrip";
import { Projection } from "@/components/media/Projection";
import { Stage, synopsisClass } from "@/components/media/Stage";
import { Button } from "@/components/ui/button";
import { useRandomPick } from "@/hooks/useRandomPick";
import { useRestorableState } from "@/hooks/useRestorableState";
import type { ListScene } from "@/lib/list-scenes";
import { cn } from "@/lib/utils";

// Portada de una lista: abre con lo que sigue por ver. La tira de abajo tiene
// todos sus títulos, y "Elegir al azar" la recorre hasta parar en uno.
export function ListStage({
  scenes,
  head,
  children,
}: {
  scenes: ListScene[];
  head: ReactNode;
  // Acciones junto a "Elegir al azar"
  children: ReactNode;
}) {
  const pending = scenes.filter((scene) => !scene.seen);
  const nextScene = pending[0] ?? scenes[0];
  const { value: activeId, setValue: setActiveId } = useRestorableState("scene", nextScene.id);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const { candidateId, isSpinning, spin } = useRandomPick(
    pending.map((scene) => scene.id),
    showPicked
  );
  const active = scenes.find((scene) => scene.id === activeId) ?? nextScene;

  function showPicked(id: string) {
    setActiveId(id);
    setPickedId(id);
    const strip = stripRef.current?.firstElementChild;
    const frame = strip?.querySelectorAll("button")[scenes.findIndex((scene) => scene.id === id)];
    if (!strip || !frame) return;
    strip.scrollTo({ left: frame.offsetLeft - (strip.clientWidth - frame.offsetWidth) / 2, behavior: "smooth" });
  }

  function getStatus() {
    if (active.id === pickedId) return "Hoy toca";
    if (active.seen) return "Ya vista";
    return active === nextScene ? "Sigue" : "Por ver";
  }

  return (
    <>
      <PageTint tint={active.tint} />
      <Stage
        head={head}
        body={
          <>
            <div key={active.id} className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <p className="text-sm text-muted-foreground">{getStatus()}</p>
              <h2 className="text-2xl font-bold leading-tight">
                <Link href={active.href} className="underline-offset-4 hover:underline">
                  {active.title}
                </Link>
                {active.year && <span className="ml-2 font-normal text-muted-foreground">{active.year}</span>}
              </h2>
              {active.overview && <p className={cn(synopsisClass, "line-clamp-3")}>{active.overview}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {pending.length > 1 && (
                <Button size="lg" disabled={isSpinning} onClick={() => spin(active.id)}>
                  <ShuffleIcon size={16} weight="bold" /> Elegir al azar
                </Button>
              )}
              {children}
            </div>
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
          <div ref={stripRef}>
            <Filmstrip
              label="Títulos de la lista"
              isRecords={false}
              frames={scenes.map((scene) => ({
                key: scene.id,
                imageUrl: scene.imageUrl,
                label: scene.title,
                isActive: scene.id === (candidateId ?? active.id),
                isSeen: scene.seen,
                onSelect: () => setActiveId(scene.id),
              }))}
            />
          </div>
        }
      />
    </>
  );
}
