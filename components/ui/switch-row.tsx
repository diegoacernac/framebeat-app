import { cn } from "@/lib/utils";

// Interruptor con su texto: toda la fila se puede tocar
export function SwitchRow({
  label,
  isOn,
  onChange,
}: {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      onClick={() => onChange(!isOn)}
      className="flex min-h-11 w-full items-center justify-between gap-4 text-left"
    >
      {label}
      <span
        className={cn("h-6.5 w-11.5 shrink-0 rounded-full p-0.75 transition-colors", isOn ? "bg-primary" : "bg-foreground/25")}
      >
        <span
          className={cn(
            "block size-5 rounded-full transition-[translate,background-color]",
            isOn ? "translate-x-5 bg-primary-foreground" : "bg-foreground"
          )}
        />
      </span>
    </button>
  );
}
