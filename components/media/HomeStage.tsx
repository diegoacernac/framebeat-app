"use client";

import Link from "next/link";
import { PageTint } from "@/components/layout/PageTint";
import { StageTitle } from "@/components/ui/stage-title";
import { useRestorableState } from "@/hooks/useRestorableState";
import { useSoundtrack } from "@/hooks/useSoundtrack";
import type { FeaturedTitle } from "@/lib/featured";
import { getMediaHref } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Filmstrip } from "./Filmstrip";
import { ModeSwitch } from "./ModeSwitch";
import { Projection } from "./Projection";
import { SoundtrackPanel } from "./SoundtrackPanel";
import { Stage, synopsisClass } from "./Stage";

const getTitleKey = ({ kind, id }: FeaturedTitle) => `${kind}-${id}`;

// Portada de Inicio: un título a la vez, elegido en la tira de abajo. El
// servidor los sortea en cada carga: aquí se conservan los primeros para que la
// portada no cambie sola al usar los filtros ni al volver con "atrás".
export function HomeStage({ titles: drawnTitles }: { titles: FeaturedTitle[] }) {
  const { value: titles } = useRestorableState("stage-titles", drawnTitles);
  const { value: activeKey, setValue: setActiveKey } = useRestorableState("stage", getTitleKey(titles[0]));
  const soundtrack = useSoundtrack();
  const active = titles.find((title) => getTitleKey(title) === activeKey) ?? titles[0];
  const isListening = soundtrack.isOpen;
  const suggestion = [
    active === titles[0] && "Sugerencia de hoy",
    active.listTitle && `Pendiente en ${active.listTitle}`,
  ]
    .filter(Boolean)
    .join(" · ");

  function choose(title: FeaturedTitle) {
    setActiveKey(getTitleKey(title));
    // En modo "Escuchar", elegir otro título pone su disco
    if (isListening) soundtrack.open(title);
  }

  return (
    <>
      <PageTint tint={active.tint} />
      <Stage
        head={
          <div key={getTitleKey(active)} className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StageTitle title={active.title} />
            <p className="pt-1 text-lg text-muted-foreground">
              {active.year}
              {active.rating > 0 && <span className="ml-3 text-primary">★ {active.rating.toFixed(1)}</span>}
            </p>
            {suggestion && <p className="text-sm text-muted-foreground">{suggestion}</p>}
          </div>
        }
        body={
          <>
            {!isListening && active.overview && (
              <p className={cn(synopsisClass, "line-clamp-4")}>
                {active.overview}
              </p>
            )}
            <ModeSwitch
              isListening={isListening}
              onWatch={soundtrack.close}
              onListen={() => soundtrack.open(active)}
            />
            {isListening ? (
              <SoundtrackPanel title={active.title} soundtrack={soundtrack} />
            ) : (
              <Link
                href={getMediaHref(active.kind, String(active.id))}
                className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Dónde verla, tráiler y reseñas
              </Link>
            )}
          </>
        }
        projection={
          <Projection
            title={active.title}
            frameUrl={active.backdropUrl}
            sleeveUrl={soundtrack.album?.coverUrl ?? active.posterUrl}
            isRecord={isListening}
            isSpinning={soundtrack.player.playingId !== null}
          />
        }
        strip={
          <Filmstrip
            label="Tus pendientes y populares"
            isRecords={isListening}
            frames={titles.map((title) => ({
              key: getTitleKey(title),
              imageUrl: title.backdropUrl,
              label: title.title,
              isActive: title === active,
              onSelect: () => choose(title),
            }))}
          />
        }
      />
    </>
  );
}
