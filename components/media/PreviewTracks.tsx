import type { usePreviewPlayer } from "@/hooks/usePreviewPlayer";
import type { AlbumDetail } from "@/lib/apple-music";
import { TrackList } from "./TrackList";

// Canciones junto a la portada: en web la lista ocupa el alto que sobra, sin
// agrandarla. Va dentro de un contenedor flex en columna.
export function PreviewTracks({
  album,
  player,
}: {
  album: AlbumDetail;
  player: ReturnType<typeof usePreviewPlayer>;
}) {
  return (
    <>
      <div className="relative border-y max-[49.99rem]:max-h-64 max-[49.99rem]:overflow-y-auto min-[50rem]:min-h-40 min-[50rem]:flex-1">
        <div className="min-[50rem]:absolute min-[50rem]:inset-0 min-[50rem]:overflow-y-auto">
          <TrackList
            tracks={album.tracks}
            playingId={player.playingId}
            onToggle={(track) =>
              track.id === player.playingId ? player.stop() : player.play(album.tracks, track.id)
            }
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Fragmentos cortesía de iTunes.{" "}
        <a
          href={album.appleMusicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline underline-offset-4"
        >
          Escuchar completo en Apple Music
        </a>
      </p>
    </>
  );
}
