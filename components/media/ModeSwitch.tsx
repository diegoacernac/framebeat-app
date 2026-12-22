import { cn } from "@/lib/utils";

const buttonClass =
  "flex h-11 items-center gap-2.5 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const activeClass = "bg-foreground text-background";
const inactiveClass = "bg-popover text-foreground hover:bg-card";

// Ver | Escuchar: el cuadro y el disco del logo como botones
export function ModeSwitch({
  isListening,
  onWatch,
  onListen,
}: {
  isListening: boolean;
  onWatch: () => void;
  onListen: () => void;
}) {
  return (
    <div role="group" aria-label="Ver o escuchar" className="flex gap-2">
      <button
        type="button"
        aria-pressed={!isListening}
        onClick={onWatch}
        className={cn(buttonClass, "px-4", isListening ? inactiveClass : activeClass)}
      >
        <span aria-hidden className="h-3.5 w-5 bg-current" /> Ver
      </button>
      <button
        type="button"
        aria-pressed={isListening}
        onClick={onListen}
        className={cn(buttonClass, "rounded-full pl-3.5 pr-5", isListening ? activeClass : inactiveClass)}
      >
        <span aria-hidden className="size-4 rounded-full border-[5px] border-current" /> Escuchar
      </button>
    </div>
  );
}
