"use client";

import type { ReactNode } from "react";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { StageTitle } from "@/components/ui/stage-title";
import { usePreviewPlayer } from "@/hooks/usePreviewPlayer";
import { splitAlbumName, type AlbumDetail } from "@/lib/apple-music";
import { PlayButton } from "./PlayButton";
import { Projection } from "./Projection";
import { Stage } from "./Stage";
import { TrackList } from "./TrackList";
import { WatchAndRate } from "./WatchAndRate";

// Ficha de un álbum: la portada y las canciones comparten el mismo reproductor
export function AlbumPlayer({
  album,
  actions,
  rateId,
  ticket,
}: {
  album: AlbumDetail;
  actions: ReactNode;
  // Ancla del atajo "Calificar"
  rateId: string;
  // La entrada para calificar y las reseñas
  ticket: ReactNode;
}) {
  const { playingId, play, stop } = usePreviewPlayer();
  const { title, edition } = splitAlbumName(album.name);
  const isPlaying = playingId !== null;

  return (
    <>
      <Stage
        head={
          <>
            <StageTitle title={title} />
            {edition && <p className="pt-1 text-sm text-muted-foreground">{edition}</p>}
            <p className="text-lg">{album.artist}</p>
            <p className="text-sm text-muted-foreground">
              {album.year}, {album.trackCount} {album.trackCount === 1 ? "canción" : "canciones"}
            </p>
          </>
        }
        body={
          <>
            <PlayButton isPlaying={isPlaying} onToggle={() => (isPlaying ? stop() : play(album.tracks))} />
            <div className="flex flex-wrap items-start gap-2">{actions}</div>
          </>
        }
        projection={
          <Projection
            title={album.name}
            frameUrl={album.coverUrl}
            sleeveUrl={album.coverUrl}
            isRecord
            isSpinning={isPlaying}
          />
        }
      />

      <main className="flex-1">
        <WatchAndRate
          id={rateId}
          providers={
            <div className="space-y-4">
              <h2 className={sectionTitleClass}>Canciones</h2>
              <TrackList
                tracks={album.tracks}
                playingId={playingId}
                onToggle={(track) => (track.id === playingId ? stop() : play(album.tracks, track.id))}
              />
              <p className="text-xs text-muted-foreground">Fragmentos de 30 segundos, cortesía de iTunes.</p>
            </div>
          }
          ticket={ticket}
          // Van con la entrada: la columna de canciones ya es larga
          reviews={null}
        />
      </main>
    </>
  );
}
