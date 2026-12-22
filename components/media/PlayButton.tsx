import { PauseIcon, PlayIcon } from "@phosphor-icons/react/dist/ssr";

// Botón principal de las portadas con disco
export function PlayButton({ isPlaying, onToggle }: { isPlaying: boolean; onToggle: () => void }) {
  const ToggleIcon = isPlaying ? PauseIcon : PlayIcon;
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex h-11 items-center gap-2.5 self-start rounded-full bg-foreground pl-4 pr-5 text-base font-bold text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <ToggleIcon size={18} weight="fill" /> {isPlaying ? "Pausar" : "Escuchar"}
    </button>
  );
}
