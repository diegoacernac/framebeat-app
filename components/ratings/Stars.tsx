import { cn } from "@/lib/utils";

// Una nota solo para leer. Las series promedian sus temporadas, por eso puede
// llegar con decimales.
export function Stars({ value, className }: { value: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span
      role="img"
      aria-label={`${value.toFixed(value % 1 ? 1 : 0)} de 5 estrellas`}
      className={cn("whitespace-nowrap tracking-wider", className)}
    >
      <span className="text-primary">{"★".repeat(full)}</span>
      <span className="text-foreground/20">{"★".repeat(5 - full)}</span>
    </span>
  );
}
