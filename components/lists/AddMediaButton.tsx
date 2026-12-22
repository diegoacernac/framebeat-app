"use client";

import { CheckIcon, PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { cn } from "@/lib/utils";

// Botón + sobre un póster: pasa a ✓ y se queda así, para seguir eligiendo
// otras sin perder de vista cuáles ya están
export function AddMediaButton({
  title,
  inList,
  adding,
  onAdd,
}: {
  title: string;
  inList: boolean;
  adding: boolean;
  onAdd: () => void;
}) {
  if (inList) {
    return (
      <span
        role="img"
        aria-label={`${title} ya está en la lista`}
        className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
      >
        <CheckIcon size={15} weight="bold" />
      </span>
    );
  }

  return (
    <Button
      type="button"
      size="icon-lg"
      disabled={adding}
      onClick={onAdd}
      aria-label={`Añadir "${title}" a la lista`}
      className="rounded-full border-white/45 bg-black/60 text-white hover:border-transparent hover:bg-primary hover:text-primary-foreground"
    >
      {adding ? <Spinner size={14} /> : <PlusIcon size={16} weight="bold" />}
    </Button>
  );
}

export function AddFeedback({
  feedback,
}: {
  feedback: { type: "ok" | "error"; text: string } | null;
}) {
  if (!feedback) return null;
  return (
    <p
      key={feedback.text}
      role="status"
      className={cn(
        "flex items-center gap-1.5 text-xs animate-in fade-in slide-in-from-top-1 duration-200",
        feedback.type === "ok" ? "text-primary" : "text-destructive"
      )}
    >
      {feedback.type === "ok" && <CheckIcon size={12} weight="bold" />}
      {feedback.text}
    </p>
  );
}
