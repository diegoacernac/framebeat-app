"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ShuffleIcon } from "@phosphor-icons/react/dist/ssr";
import { PageTint } from "@/components/layout/PageTint";
import { Filmstrip } from "@/components/media/Filmstrip";
import { PlayButton } from "@/components/media/PlayButton";
import { PreviewTracks } from "@/components/media/PreviewTracks";
import { Projection } from "@/components/media/Projection";
import { Stage } from "@/components/media/Stage";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { StageTitle } from "@/components/ui/stage-title";
import { useRandomPick } from "@/hooks/useRandomPick";
import { useRestorableState } from "@/hooks/useRestorableState";
import { useSoundtrack } from "@/hooks/useSoundtrack";
import { splitAlbumName } from "@/lib/apple-music";
import type { StageAlbum } from "@/lib/stage-albums";

// Con menos, la tira queda casi vacía
const MIN_STRIP_ALBUMS = 4;

// Portada de Música: un disco a la vez, elegido en la tira o al azar. Las
// canciones se piden recién al pulsar "Escuchar".
export function MusicStage({
  albums,
  openingId,
  source,
}: {
  albums: StageAlbum[];
  openingId: string;
  // De dónde salen los discos: "De tu colección"
  source: string;
}) {
  const { value: activeId, setValue: setActiveId } = useRestorableState(`stage-${source}`, openingId);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const { status, album, player, isOpen, open, close } = useSoundtrack();
  const { candidateId, isSpinning, spin } = useRandomPick(
    albums.map(({ id }) => id),
    showPicked
  );
  const active = albums.find(({ id }) => id === activeId) ?? albums[0];
  const { title, edition } = splitAlbumName(active.name);
  const isPlaying = player.playingId !== null;

  function choose(id: string) {
    setActiveId(id);
    // Si ya estaba sonando algo, elegir otro disco lo pone
    if (isOpen) open({ kind: "album", id });
  }

  function showPicked(id: string) {
    choose(id);
    setPickedId(id);
    const strip = stripRef.current?.firstElementChild;
    const frame = strip?.querySelectorAll("button")[albums.findIndex((item) => item.id === id)];
    if (!strip || !frame) return;
    strip.scrollTo({ left: frame.offsetLeft - (strip.clientWidth - frame.offsetWidth) / 2, behavior: "smooth" });
  }

  function togglePlay() {
    if (isPlaying) player.stop();
    else if (album && status === "ready") player.play(album.tracks);
    else open({ kind: "album", id: active.id });
  }

  return (
    <>
      <PageTint tint={active.tint} />
      <Stage
        head={
          <div key={active.id} className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StageTitle title={title} />
            {edition && <p className="pt-1 text-sm text-muted-foreground">{edition}</p>}
            <p className="text-lg">
              {active.artist}
              {active.year && <span className="ml-3 text-muted-foreground">{active.year}</span>}
            </p>
            <p className="text-sm text-muted-foreground">{active.id === pickedId ? "Hoy toca" : source}</p>
          </div>
        }
        body={
          <>
            {isOpen && (
              // En móvil va al final: si no, empujaría "Pausar" bajo el menú
              <div
                data-fill
                className="flex flex-1 flex-col gap-3 animate-in fade-in duration-300 max-[50rem]:order-last"
              >
                {status === "loading" && (
                  <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Spinner size={14} /> Poniendo el disco…
                  </p>
                )}
                {status === "ready" && album && <PreviewTracks album={album} player={player} />}
                {(status === "error" || status === "missing") && (
                  <p role="alert" className="text-sm text-destructive">
                    No se pudieron cargar las canciones. Intenta de nuevo.
                  </p>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <PlayButton isPlaying={isPlaying} onToggle={togglePlay} />
              {albums.length > 1 && (
                <Button size="lg" variant="outline" className="h-11" disabled={isSpinning} onClick={() => spin(active.id)}>
                  <ShuffleIcon size={16} weight="bold" /> Elegir al azar
                </Button>
              )}
              {isOpen && (
                <Button size="lg" variant="ghost" className="h-11" onClick={close}>
                  Cerrar canciones
                </Button>
              )}
            </div>
            <Link
              href={`/albums/${active.id}`}
              className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Ver el álbum y calificarlo
            </Link>
          </>
        }
        projection={
          <Projection
            title={active.name}
            frameUrl={active.coverUrl}
            sleeveUrl={active.coverUrl}
            isRecord
            isSpinning={isPlaying}
          />
        }
        strip={
          albums.length >= MIN_STRIP_ALBUMS && (
            <div ref={stripRef}>
              <Filmstrip
                label={source}
                isRecords
                frames={albums.map(({ id, name, artist, coverUrl }) => ({
                  key: id,
                  imageUrl: coverUrl,
                  label: `${name}, ${artist}`,
                  isActive: id === (candidateId ?? active.id),
                  onSelect: () => choose(id),
                }))}
              />
            </div>
          )
        }
      />
    </>
  );
}
