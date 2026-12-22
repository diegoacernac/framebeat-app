import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";

// Completa el mural de una lista que recién empieza, para que sus primeros
// títulos no salgan gigantes
export function AddTile() {
  return (
    <Link
      href="#anadir"
      className="flex h-full min-h-28 flex-col items-center justify-center gap-3 bg-foreground/5 font-semibold transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring"
    >
      <PlusIcon size={32} weight="bold" />
      Añadir más títulos
    </Link>
  );
}
