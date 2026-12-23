"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { buildDiscoverQuery, MOODS, type DiscoverFilterValues } from "@/lib/discover";

// Cuánto esperar tras el último clic antes de buscar: permite marcar
// varios filtros seguidos sin disparar una búsqueda por cada uno
const APPLY_DELAY_MS = 350;

// Estado de los filtros de "¿Qué vemos?". Se aplican solos: cada cambio pasa a
// la URL y el servidor trae los resultados.
export function useDiscoverFilters(
  initialValues: DiscoverFilterValues,
  // Avisa qué filtros se mandaron a la URL
  onApply: (query: string) => void
) {
  const router = useRouter();
  const pathname = usePathname();
  const [values, setValues] = useState(initialValues);
  const query = buildDiscoverQuery(values);
  const [appliedQuery, setAppliedQuery] = useState(query);
  // Duran hasta que el servidor trae los resultados nuevos
  const [isApplying, startApplying] = useTransition();
  const [isShuffling, startShuffling] = useTransition();

  useEffect(() => {
    if (query === appliedQuery) return;
    const timer = setTimeout(() => {
      setAppliedQuery(query);
      onApply(query);
      // replace en vez de push: el historial no se llena con un paso por clic
      startApplying(() => router.replace(`${pathname}?${query}`, { scroll: false }));
    }, APPLY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, appliedQuery, router, pathname, onApply]);

  function update(changes: Partial<DiscoverFilterValues>) {
    setValues((current) => {
      const next = { ...current, ...changes };
      // TMDB no tiene géneros de Terror ni Romance para series
      const lacksMood = next.kind === "tv" && !MOODS.find(({ id }) => id === next.mood)?.tv;
      return lacksMood ? { ...next, mood: "" } : next;
    });
  }

  // Mismos filtros, página al azar (la elige el servidor según cuántas hay). r
  // es un valor único para que navegue aunque no cambie nada.
  function shuffle() {
    const r = Math.random().toString(36).slice(2, 8);
    setAppliedQuery(query);
    onApply(query);
    startShuffling(() => router.push(`${pathname}?${query}&shuffle=1&r=${r}`, { scroll: false }));
  }

  return { values, update, shuffle, isUpdating: isApplying || query !== appliedQuery, isShuffling };
}
