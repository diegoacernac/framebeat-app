"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckIcon, StarIcon, TrashIcon } from "@phosphor-icons/react/dist/ssr";
import { Spinner } from "@/components/ui/spinner";
import type { ListTitle } from "@/lib/list-scenes";
import { cn } from "@/lib/utils";

const actionClass =
  "flex h-9 min-w-9 items-center justify-center gap-1 rounded-full border px-2 text-xs font-semibold text-white transition-colors active:scale-95 disabled:opacity-60";
const idleActionClass = "border-white/45 bg-black/55 hover:border-transparent hover:bg-primary hover:text-primary-foreground";
const activeActionClass = "border-transparent bg-primary text-primary-foreground";

// Lo que se puede hacer con un título de la lista: marcar vista, calificar y
// quitar. Mientras se quita marca aria-busy, para que la tarjeta se atenúe.
export function ListItemActions({
  listId,
  listItemId,
  item,
  myStars,
}: {
  listId: string;
  listItemId: string;
  item: ListTitle;
  myStars: number | undefined;
}) {
  const router = useRouter();
  // Cambia al instante; si la API falla, React vuelve solo al valor real
  const [isSeen, setIsSeen] = useOptimistic(item.seen);
  const [, startToggle] = useTransition();
  const [isRemoving, setIsRemoving] = useState(false);

  // Las series se califican por temporada
  const rateHref = `${item.href}#${item.type === "tv" ? "temporadas" : "calificar"}`;

  function toggleSeen() {
    startToggle(async () => {
      setIsSeen(!item.seen);
      await fetch(`/api/lists/${listId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaItemId: item.id, completed: !item.seen }),
      });
      router.refresh();
    });
  }

  async function removeItem() {
    if (!confirm(`¿Quitar "${item.title}" de la lista?`)) return;

    setIsRemoving(true);
    const isRemoved = await fetch(`/api/lists/${listId}/items/${listItemId}`, { method: "DELETE" })
      .then((res) => res.ok)
      .catch(() => false);
    if (isRemoved) {
      router.refresh();
      return;
    }
    setIsRemoving(false);
    alert("No se pudo quitar. Intenta de nuevo.");
  }

  return (
    <div aria-busy={isRemoving} className="flex gap-1.5">
      <button
        type="button"
        onClick={toggleSeen}
        aria-pressed={isSeen}
        aria-label={isSeen ? `Desmarcar "${item.title}" como vista` : `Marcar "${item.title}" como vista`}
        title={isSeen ? "Vista · tocar para desmarcar" : "Marcar como vista"}
        className={cn(actionClass, isSeen ? activeActionClass : idleActionClass)}
      >
        <CheckIcon size={15} weight="bold" />
      </button>
      <Link
        href={rateHref}
        aria-label={myStars ? `Tu nota para "${item.title}": ${myStars}. Cambiarla` : `Calificar "${item.title}"`}
        title={myStars ? "Tu nota · tocar para cambiarla" : "Calificar"}
        className={cn(actionClass, idleActionClass)}
      >
        <StarIcon size={15} weight={myStars ? "fill" : "regular"} />
        {myStars}
      </Link>
      <button
        type="button"
        onClick={removeItem}
        disabled={isRemoving}
        aria-label={`Quitar "${item.title}" de la lista`}
        title="Quitar de la lista"
        className={cn(actionClass, idleActionClass)}
      >
        {isRemoving ? <Spinner size={14} /> : <TrashIcon size={15} />}
      </button>
    </div>
  );
}
