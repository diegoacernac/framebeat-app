import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { AnchorLink } from "@/components/ui/anchor-link";

// Completa el mural de una lista o colección que recién empieza, para que lo
// primero no salga gigante
export function AddTile({ href = "#anadir", label = "Añadir más títulos" }: { href?: `#${string}`; label?: string }) {
  return (
    <AnchorLink
      href={href}
      className="flex h-full min-h-28 flex-col items-center justify-center gap-3 bg-foreground/5 p-2 text-center font-semibold transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring"
    >
      <PlusIcon size={32} weight="bold" />
      {label}
    </AnchorLink>
  );
}
