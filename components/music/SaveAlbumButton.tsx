"use client";

import { CheckIcon, PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { useAlbumCollection } from "@/hooks/useAlbumCollection";

export function SaveAlbumButton({ albumId, initialIsSaved }: { albumId: string; initialIsSaved: boolean }) {
  const { isSaved, isSaving, hasError, toggle } = useAlbumCollection(initialIsSaved ? [albumId] : []);
  const isInCollection = isSaved(albumId);

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant={isInCollection ? "secondary" : "default"}
        disabled={isSaving(albumId)}
        aria-pressed={isInCollection}
        title={isInCollection ? "Quitar de tu colección" : undefined}
        onClick={() => toggle(albumId)}
      >
        {isInCollection ? (
          <>
            <CheckIcon weight="bold" className="text-primary" /> En tu colección
          </>
        ) : (
          <>
            <PlusIcon weight="bold" /> Guardar en mi colección
          </>
        )}
      </Button>
      {hasError && (
        <p role="alert" className="text-xs text-destructive">
          No se pudo guardar el cambio.
        </p>
      )}
    </div>
  );
}
