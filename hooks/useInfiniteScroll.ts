"use client";

import { useEffect, useRef } from "react";

// Cuánto antes de llegar al final se pide la siguiente tanda
const PRELOAD_MARGIN = "800px";

// Llama a `onReachEnd` cuando el elemento con el ref devuelto se acerca a la
// pantalla. Al pasar `enabled` de false a true vuelve a comprobar: si la tanda
// recién cargada no llenó la pantalla, pide otra.
export function useInfiniteScroll(enabled: boolean, onReachEnd: () => void) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onReachEndRef = useRef(onReachEnd);

  useEffect(() => {
    onReachEndRef.current = onReachEnd;
  });

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!enabled || !sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onReachEndRef.current();
      },
      { rootMargin: PRELOAD_MARGIN }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled]);

  return sentinelRef;
}
