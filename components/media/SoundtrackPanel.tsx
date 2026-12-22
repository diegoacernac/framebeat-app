import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { useSoundtrack } from "@/hooks/useSoundtrack";
import { getAppleMusicSearchUrl } from "@/lib/apple-music";
import { TrackList } from "./TrackList";

// Lo que se ve al pulsar "Escuchar": el álbum encontrado y sus canciones
export function SoundtrackPanel({
  title,
  soundtrack: { status, album, player },
}: {
  title: string;
  soundtrack: ReturnType<typeof useSoundtrack>;
}) {
  if (status === "loading") {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner size={14} /> Buscando la banda sonora…
      </p>
    );
  }

  if (status !== "ready" || !album) {
    return (
      <div className="space-y-3 animate-in fade-in duration-300">
        <p className="text-sm text-muted-foreground">
          {status === "error"
            ? "No se pudo buscar la banda sonora. Intenta de nuevo."
            : "No encontramos la banda sonora original en el catálogo."}
        </p>
        <Button asChild variant="outline">
          <a href={getAppleMusicSearchUrl(title)} target="_blank" rel="noopener noreferrer">
            Buscarla en Apple Music
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-in fade-in duration-300">
      <div>
        <Link href={`/albums/${album.id}`} className="font-semibold underline-offset-4 hover:underline">
          {album.name}
        </Link>
        <p className="text-sm text-muted-foreground">{album.artist}</p>
      </div>
      <div className="max-h-64 overflow-y-auto border-y">
        <TrackList
          tracks={album.tracks}
          playingId={player.playingId}
          onToggle={(track) =>
            track.id === player.playingId ? player.stop() : player.play(album.tracks, track.id)
          }
        />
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
    </div>
  );
}
