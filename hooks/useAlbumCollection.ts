"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function withToggled(ids: Set<string>, id: string) {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
}

// Guardar y quitar álbumes de mi colección. Se marca al instante y se deshace
// si el servidor no pudo.
export function useAlbumCollection(initialSavedIds: string[]) {
  const router = useRouter();
  const [savedIds, setSavedIds] = useState(() => new Set(initialSavedIds));
  const [savingIds, setSavingIds] = useState<Set<string>>(() => new Set());
  const [hasError, setHasError] = useState(false);

  async function toggle(id: string) {
    const method = savedIds.has(id) ? "DELETE" : "PUT";
    setHasError(false);
    setSavedIds((ids) => withToggled(ids, id));
    setSavingIds((ids) => withToggled(ids, id));

    const isDone = await fetch(`/api/albums/${id}/collection`, { method })
      .then((res) => res.ok)
      .catch(() => false);

    setSavingIds((ids) => withToggled(ids, id));
    if (isDone) {
      // La portada y la pared de Música salen del servidor
      router.refresh();
      return;
    }
    setSavedIds((ids) => withToggled(ids, id));
    setHasError(true);
  }

  return {
    isSaved: (id: string) => savedIds.has(id),
    isSaving: (id: string) => savingIds.has(id),
    hasError,
    toggle,
  };
}
