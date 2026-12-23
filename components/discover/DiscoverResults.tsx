"use client";

import { useState } from "react";
import { PosterSheet, PosterTile, PosterTileSkeletons, SHEET_COLUMNS } from "@/components/media/PosterSheet";
import { Button } from "@/components/ui/button";
import { getPosterUrl } from "@/lib/tmdb";
import type { DiscoverTitle } from "@/lib/rental";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useRestorableState } from "@/hooks/useRestorableState";
import { cn } from "@/lib/utils";
import { useHideSeen } from "./HideSeenProvider";

type Props = {
  // Identifica esta búsqueda: al volver con "atrás" se recupera su lista
  searchKey: string;
  initialMovies: DiscoverTitle[];
  startPage: number;
  totalPages: number;
  // Filtros actuales como query string (sin page/shuffle), para pedir más páginas
  filterQuery: string;
  // IDs TMDB que ya viste (calificaste o marcaste como vista)
  seenIds: string[];
  kind: "movie" | "tv";
};

// Mientras DiscoverFilters está navegando (marca data-pending), los resultados
// viejos se atenúan. Funciona con CSS puro: ExploreSection es
// group/discover y aquí preguntamos si "tiene" algo con data-pending.
const PENDING_DIM =
  "transition-opacity duration-200 group-has-[[data-pending]]/discover:pointer-events-none group-has-[[data-pending]]/discover:opacity-40";

export function DiscoverResults({
  searchKey,
  initialMovies,
  startPage,
  totalPages,
  filterQuery,
  seenIds,
  kind,
}: Props) {
  const noun = kind === "tv" ? "series" : "películas";
  const {
    value: { movies, page },
    setValue: setLoaded,
    isRestored,
  } = useRestorableState(`results|${searchKey}`, { movies: initialMovies, page: startPage });
  // Las recuperadas ya se vieron: no se vuelven a animar
  const [restoredCount] = useState(isRestored ? movies.length : 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const { hideSeen } = useHideSeen();

  const hasMore = page < totalPages;
  const seenSet = new Set(seenIds);
  const visible = movies
    .map((movie, position) => ({ movie, position }))
    .filter(({ movie }) => !hideSeen || !seenSet.has(String(movie.id)));

  // Completa la última fila y suma una más
  const loadingTiles = SHEET_COLUMNS * 2 - (visible.length % SHEET_COLUMNS);

  async function loadMore() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/discover?${filterQuery}&page=${page + 1}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { results: DiscoverTitle[] } = await res.json();
      // El orden por popularidad puede moverse entre páginas: evitamos duplicados
      setLoaded((prev) => {
        const loadedIds = new Set(prev.movies.map((m) => m.id));
        return {
          movies: [...prev.movies, ...data.results.filter((m) => !loadedIds.has(m.id))],
          page: page + 1,
        };
      });
    } catch {
      setError(true);
    }
    setLoading(false);
  }

  // Tras un error no reintenta solo: espera al botón "Reintentar"
  const sentinelRef = useInfiniteScroll(hasMore && !loading && !error, loadMore);

  if (movies.length === 0) {
    return (
      <p className={cn("text-sm text-muted-foreground", PENDING_DIM)}>
        No encontramos {noun} con esos filtros en Perú. Prueba quitando alguno.
      </p>
    );
  }

  return (
    <div className={cn("space-y-6", PENDING_DIM)}>
      {visible.length === 0 && !hasMore ? (
        <p className="text-sm text-muted-foreground animate-in fade-in duration-300">
          Ya viste todas las de esta búsqueda.
        </p>
      ) : (
        <PosterSheet>
          {visible.map(({ movie, position }, i) => {
            const isFirstBatch = position < initialMovies.length;
            return (
              <PosterTile
                key={movie.id}
                index={i}
                // Las siguientes tandas cargan fuera de la vista
                animated={isFirstBatch && position >= restoredCount}
                href={`${kind === "tv" ? "/series" : "/movies"}/${movie.id}`}
                title={movie.title}
                subtitle={movie.release_date?.slice(0, 4)}
                imageUrl={getPosterUrl(movie.poster_path)}
                seen={seenSet.has(String(movie.id))}
                rating={movie.vote_average}
                overview={movie.overview}
                rentOrBuyOnly={movie.rentOrBuyOnly}
              />
            );
          })}
          {loading && <PosterTileSkeletons count={loadingTiles} />}
        </PosterSheet>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p className="text-sm text-destructive">No se pudieron cargar más {noun}.</p>
          <Button variant="outline" onClick={loadMore}>
            Reintentar
          </Button>
        </div>
      )}

      <div ref={sentinelRef} aria-hidden />
    </div>
  );
}
