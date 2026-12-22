"use client";

import type { ReactNode } from "react";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react/dist/ssr";
import { StageTitle } from "@/components/ui/stage-title";
import { usePreviewPlayer } from "@/hooks/usePreviewPlayer";
import type { AlbumDetail } from "@/lib/apple-music";
import { Projection } from "./Projection";
import { stageCopyClass, stageGridClass, stageProjectionClass } from "./stage-layout";
import { TrackList } from "./TrackList";

// "Interstellar (Original Motion Picture Soundtrack) [Expanded Edition]" →
// el nombre en grande y la edición aparte, en letra normal
function splitAlbumName(name: string) {
  const editionStart = name.search(/\s[([]/);
  return editionStart > 0
    ? { title: name.slice(0, editionStart), edition: name.slice(editionStart + 1) }
    : { title: name, edition: null };
}

// Cabecera y canciones de un álbum: comparten el mismo reproductor
export function AlbumPlayer({ album, actions }: { album: AlbumDetail; actions: ReactNode }) {
  const { playingId, play, stop } = usePreviewPlayer();
  const { title, edition } = splitAlbumName(album.name);
  const isPlaying = playingId !== null;
  const ToggleIcon = isPlaying ? PauseIcon : PlayIcon;

  return (
    <>
      <section className={stageGridClass}>
        <div className={`${stageCopyClass} self-center`}>
          <div className="space-y-3">
            <StageTitle title={title} />
            {edition && <p className="text-sm text-muted-foreground">{edition}</p>}
            <p className="text-lg">{album.artist}</p>
            <p className="text-sm text-muted-foreground">
              {album.year}, {album.trackCount} {album.trackCount === 1 ? "canción" : "canciones"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (isPlaying ? stop() : play(album.tracks))}
            className="flex h-11 items-center gap-2.5 rounded-full bg-foreground pl-4 pr-5 text-base font-bold text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ToggleIcon size={18} weight="fill" /> {isPlaying ? "Pausar" : "Escuchar"}
          </button>
          <div className="flex flex-wrap items-start gap-2">{actions}</div>
        </div>
        <div className={stageProjectionClass}>
          <Projection
            title={album.name}
            frameUrl={album.coverUrl}
            sleeveUrl={album.coverUrl}
            isRecord
            isSpinning={isPlaying}
          />
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl space-y-3 px-4 sm:px-8 lg:max-w-6xl">
        <h2 className="text-xl font-semibold">Canciones</h2>
        <TrackList
          tracks={album.tracks}
          playingId={playingId}
          onToggle={(track) => (track.id === playingId ? stop() : play(album.tracks, track.id))}
        />
        <p className="text-xs text-muted-foreground">Fragmentos de 30 segundos, cortesía de iTunes.</p>
      </section>
    </>
  );
}
