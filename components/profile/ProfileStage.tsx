"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { PageTint } from "@/components/layout/PageTint";
import { Filmstrip } from "@/components/media/Filmstrip";
import { Projection } from "@/components/media/Projection";
import { Stage } from "@/components/media/Stage";
import { useRestorableState } from "@/hooks/useRestorableState";
import type { ProfileScene } from "@/lib/profile-ratings";

// Portada del perfil: lo mejor calificado en pantalla, y en la tira para
// elegir otro. El color de la sala sigue al título elegido.
export function ProfileStage({
  scenes,
  head,
  children,
}: {
  scenes: ProfileScene[];
  head: ReactNode;
  children: ReactNode;
}) {
  const { value: activeKey, setValue: setActiveKey } = useRestorableState("scene", scenes[0].key);
  const active = scenes.find((scene) => scene.key === activeKey) ?? scenes[0];

  return (
    <>
      <PageTint tint={active.tint} />
      <Stage
        head={head}
        body={children}
        projection={
          <div className="relative h-full">
            <Projection
              title={active.title}
              frameUrl={active.imageUrl}
              sleeveUrl={active.posterUrl}
              isRecord={false}
              isSpinning={false}
            />
            <Link
              href={active.href}
              className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate bg-black/75 px-3 py-1.5 text-sm font-medium text-white underline-offset-4 hover:underline min-[50rem]:bottom-5 min-[50rem]:left-5"
            >
              {active.title}
              <span className="ml-2 text-primary" aria-label={`${active.stars} de 5 estrellas`}>
                {"★".repeat(active.stars)}
              </span>
            </Link>
          </div>
        }
        strip={
          <Filmstrip
            label="Lo mejor calificado"
            isRecords={false}
            frames={scenes.map((scene) => ({
              key: scene.key,
              imageUrl: scene.imageUrl,
              label: scene.title,
              isActive: scene === active,
              onSelect: () => setActiveKey(scene.key),
            }))}
          />
        }
      />
    </>
  );
}
