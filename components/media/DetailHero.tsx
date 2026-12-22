"use client";

import type { ReactNode } from "react";
import { useSoundtrack, type SoundtrackSource } from "@/hooks/useSoundtrack";
import { ModeSwitch } from "./ModeSwitch";
import { Projection } from "./Projection";
import { SoundtrackPanel } from "./SoundtrackPanel";
import { stageCopyClass, stageGridClass, stageProjectionClass } from "./stage-layout";

// Cabecera de las fichas de película y serie. "Ver" muestra la imagen y los
// datos; "Escuchar" convierte la imagen en vinilo y los datos en canciones.
export function DetailHero({
  title,
  backdropUrl,
  posterUrl,
  soundtrackSource,
  head,
  children,
}: {
  title: string;
  backdropUrl: string | null;
  posterUrl: string | null;
  soundtrackSource: SoundtrackSource;
  // Título, tagline, año/duración/nota, director
  head: ReactNode;
  // Géneros, sinopsis y acciones
  children: ReactNode;
}) {
  const soundtrack = useSoundtrack();

  return (
    <section className={stageGridClass}>
      <div className={stageCopyClass}>
        <div className="space-y-3">{head}</div>
        <ModeSwitch
          isListening={soundtrack.isOpen}
          onWatch={soundtrack.close}
          onListen={() => soundtrack.open(soundtrackSource)}
        />
        {soundtrack.isOpen ? <SoundtrackPanel title={title} soundtrack={soundtrack} /> : children}
      </div>
      <div className={stageProjectionClass}>
        <Projection
          title={title}
          frameUrl={backdropUrl ?? posterUrl}
          sleeveUrl={soundtrack.album?.coverUrl ?? posterUrl}
          isRecord={soundtrack.isOpen}
          isSpinning={soundtrack.player.playingId !== null}
        />
      </div>
    </section>
  );
}
