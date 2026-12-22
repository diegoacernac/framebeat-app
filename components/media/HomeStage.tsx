"use client";

import Image from "next/image";
import Link from "next/link";
import { PageTint } from "@/components/layout/PageTint";
import { Button } from "@/components/ui/button";
import { StageTitle } from "@/components/ui/stage-title";
import { useRestorableState } from "@/hooks/useRestorableState";
import { useSoundtrack } from "@/hooks/useSoundtrack";
import type { FeaturedTitle } from "@/lib/featured";
import { getMediaHref } from "@/lib/media";
import { cn } from "@/lib/utils";
import { ModeSwitch } from "./ModeSwitch";
import { Projection } from "./Projection";
import { SoundtrackPanel } from "./SoundtrackPanel";
import { stageCopyClass, stageGridClass, stageProjectionClass } from "./stage-layout";
import styles from "./filmstrip.module.css";

const getTitleKey = ({ kind, id }: FeaturedTitle) => `${kind}-${id}`;

// Portada de Inicio: un título a la vez, elegida en la tira de abajo
export function HomeStage({ titles }: { titles: FeaturedTitle[] }) {
  const { value: activeKey, setValue: setActiveKey } = useRestorableState("stage", getTitleKey(titles[0]));
  const soundtrack = useSoundtrack();
  const active = titles.find((title) => getTitleKey(title) === activeKey) ?? titles[0];
  const isListening = soundtrack.isOpen;

  function choose(title: FeaturedTitle) {
    setActiveKey(getTitleKey(title));
    // En modo "Escuchar", elegir otro título pone su disco
    if (isListening) soundtrack.open(title);
  }

  return (
    <>
      <PageTint tint={active.tint} />
      <section className={stageGridClass}>
        <div className={cn(stageCopyClass, "self-center")}>
          <div key={getTitleKey(active)} className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StageTitle title={active.title} />
            <p className="text-lg text-muted-foreground">
              {active.year}
              {active.rating > 0 && <span className="ml-3 text-primary">★ {active.rating.toFixed(1)}</span>}
            </p>
            {active.listTitle && (
              <p className="text-sm text-muted-foreground">
                Pendiente en <span className="font-medium text-foreground">{active.listTitle}</span>
              </p>
            )}
          </div>
          <ModeSwitch
            isListening={isListening}
            onWatch={soundtrack.close}
            onListen={() => soundtrack.open(active)}
          />
          {isListening ? (
            <SoundtrackPanel title={active.title} soundtrack={soundtrack} />
          ) : (
            <Button asChild variant="link" className="px-0 text-sm">
              <Link href={getMediaHref(active.kind, String(active.id))}>Dónde verla, tráiler y reseñas</Link>
            </Button>
          )}
        </div>
        <div className={stageProjectionClass}>
          <Projection
            title={active.title}
            frameUrl={active.backdropUrl}
            sleeveUrl={soundtrack.album?.coverUrl ?? active.posterUrl}
            isRecord={isListening}
            isSpinning={soundtrack.player.playingId !== null}
          />
        </div>
      </section>

      <div className={cn(styles.strip, isListening && styles.records)}>
        <div role="group" aria-label="Tus pendientes y populares" className={styles.frames}>
          {titles.map((title) => (
            <button
              key={getTitleKey(title)}
              type="button"
              aria-label={title.title}
              aria-pressed={title === active}
              onClick={() => choose(title)}
            >
              <Image src={title.backdropUrl} alt="" fill sizes="192px" />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
