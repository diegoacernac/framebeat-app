"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Vive fuera de React para sobrevivir al desmontaje de la página. Solo en
// memoria (no sessionStorage): leer del navegador en el primer render daría
// un HTML distinto al del servidor al recargar.
const snapshots = new Map<string, unknown>();

// Marca en history.state: "esta entrada del historial ya se visitó". Al volver
// con atrás/adelante la entrada la conserva; un enlace crea una entrada nueva,
// sin marca, y la página abre limpia. No se usa el evento popstate porque Next
// pinta la página de destino antes de que otros listeners lleguen a correr.
const VISITED_FLAG = "framebeatVisited";

function markEntryAsVisited() {
  if (window.history.state?.[VISITED_FLAG]) return;
  // Se conserva el resto del estado: Next guarda ahí el suyo
  window.history.replaceState({ ...window.history.state, [VISITED_FLAG]: true }, "");
}

// useState que recupera su último valor al volver con atrás/adelante.
// `isRestored` es true mientras el valor siga siendo el recuperado.
export function useRestorableState<T>(key: string, initialValue: T) {
  const pathname = usePathname();
  const snapshotKey = `${pathname}|${key}`;

  const [restored] = useState(() =>
    snapshots.has(snapshotKey) && window.history.state?.[VISITED_FLAG]
      ? { value: snapshots.get(snapshotKey) as T }
      : null
  );
  const [value, setValue] = useState<T>(restored ? restored.value : initialValue);

  useEffect(() => {
    snapshots.set(snapshotKey, value);
    markEntryAsVisited();
  }, [snapshotKey, value]);

  return { value, setValue, isRestored: restored !== null && restored.value === value };
}
