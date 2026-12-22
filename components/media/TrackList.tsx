import { PauseIcon, PlayIcon } from "@phosphor-icons/react/dist/ssr";
import { formatTrackDuration, type AlbumTrack } from "@/lib/apple-music";
import { cn } from "@/lib/utils";

export function TrackList({
  tracks,
  playingId,
  onToggle,
}: {
  tracks: AlbumTrack[];
  playingId: string | null;
  onToggle: (track: AlbumTrack) => void;
}) {
  return (
    <ol className="divide-y">
      {tracks.map((track) => {
        const isPlaying = track.id === playingId;
        const ToggleIcon = isPlaying ? PauseIcon : PlayIcon;
        return (
          <li key={track.id}>
            <button
              type="button"
              onClick={() => onToggle(track)}
              disabled={!track.previewUrl}
              aria-pressed={isPlaying}
              className={cn(
                "group flex min-h-11 w-full items-center gap-3 px-2 text-left text-sm transition-colors",
                "hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50",
                isPlaying && "bg-primary text-primary-foreground hover:bg-primary"
              )}
            >
              <span className="relative flex w-6 shrink-0 justify-center tabular-nums">
                <span className={cn("transition-opacity group-hover:opacity-0", isPlaying && "opacity-0")}>
                  {track.number}
                </span>
                <ToggleIcon
                  weight="fill"
                  size={16}
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100",
                    isPlaying && "opacity-100"
                  )}
                />
              </span>
              <span className="min-w-0 flex-1 truncate">{track.name}</span>
              <span className="shrink-0 tabular-nums opacity-70">{formatTrackDuration(track.durationMs)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
