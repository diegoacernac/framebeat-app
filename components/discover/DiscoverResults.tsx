"use client";

import { Fragment, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShuffleIcon } from "@phosphor-icons/react/dist/ssr";
import { PosterSheet, PosterTile, PosterTileSkeletons, SHEET_COLUMNS } from "@/components/media/PosterSheet";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { getPosterUrl } from "@/lib/tmdb";
import type { DiscoverTitle } from "@/lib/rental";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useRestorableState } from "@/hooks/useRestorableState";
import { cn } from "@/lib/utils";
import { chipClass } from "@/components/ui/chip";

type Props = {
  // Identifica esta búsqueda: al volver con "atrás" se recupera su lista
  searchKey: string;
  initialMovies: DiscoverTitle[];
  startPage: number;
  totalPages: number;
  totalResults: number;
  // Filtros actuales como query string (sin page/shuffle), para pedir más páginas
  filterQuery: string;
  shuffled: boolean;
  // IDs TMDB que ya viste (calificaste o marcaste como vista)
  seenIds: string[];
  kind: "movie" | "tv";
  // Sin filtros: se muestra lo más popular en Perú, con su propio título
  popular?: boolean;
};

// Mientras DiscoverFilters está navegando (marca data-pending), los resultados
// viejos se atenúan. Funciona con CSS puro: ExploreSection es
// group/discover y aquí preguntamos si "tiene" algo con data-pending.
const PENDING_DIM =
  "transition-opacity duration-200 group-has-[[data-pending]]/discover:pointer-events-none group-has-[[data-pending]]/discover:opacity-40";

// Escalona la aparición de una fila
const REVEAL_STAGGER_MS = 60;

export function DiscoverResults({
  searchKey,
  initialMovies,
  startPage,
  totalPages,
  totalResults,
  filterQuery,
  shuffled,
  popular = false,
  seenIds,
  kind,
}: Props) {
  const noun = kind === "tv" ? ["serie", "series"] : ["película", "películas"];
  const {
    value: { movies, page },
    setValue: setLoaded,
    isRestored,
  } = useRestorableState(`results|${searchKey}`, { movies: initialMovies, page: startPage });
  // Las recuperadas ya se vieron: no se vuelven a animar
  const [restoredCount] = useState(isRestored ? movies.length : 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const { value: hideSeen, setValue: setHideSeen } = useRestorableState("hide-seen", false);
  const router = useRouter();
  const pathname = usePathname();
  const [isShuffling, startShuffle] = useTransition();

  // "Mezclar": misma búsqueda, página al azar (la elige el server según
  // cuántas hay). r es un valor único para que navegue aunque no cambie nada.
  function shuffle() {
    const r = Math.random().toString(36).slice(2, 8);
    startShuffle(() => {
      router.push(`${pathname}?${filterQuery}&shuffle=1&r=${r}`, { scroll: false });
    });
  }

  const hasMore = page < totalPages;
  const seenSet = new Set(seenIds);
  const seenCount = movies.filter((m) => seenSet.has(String(m.id))).length;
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
        No encontramos {noun[1]} con esos filtros en Perú. Prueba quitando alguno.
      </p>
    );
  }

  return (
    // data-pending al mezclar: atenúa la lista igual que al cambiar filtros
    <div className={cn("space-y-6", PENDING_DIM)} data-pending={isShuffling || undefined}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <p className="text-xs text-muted-foreground">
            {popular && !shuffled && (
              <span className="mr-2 font-medium uppercase tracking-[0.12em] text-foreground">
                Populares ahora en Perú
              </span>
            )}
            {shuffled ? "Selección al azar entre " : ""}
            {totalResults.toLocaleString("es-PE")}{" "}
            {totalResults === 1 ? noun[0] : noun[1]}
            {" · "}mostrando {visible.length}
          </p>
          {totalPages > 1 && (
            <button
              type="button"
              onClick={shuffle}
              disabled={isShuffling}
              title="Otra tanda al azar con los mismos filtros"
              className="flex items-center gap-1 border border-foreground/25 px-2.5 py-1 text-xs text-foreground/80 transition-colors hover:border-foreground/70 hover:text-foreground disabled:opacity-50"
            >
              {isShuffling ? <Spinner size={12} /> : <ShuffleIcon size={12} />}
              Mezclar
            </button>
          )}
        </div>

        {seenCount > 0 && (
          <button
            type="button"
            onClick={() => setHideSeen((h) => !h)}
            aria-pressed={hideSeen}
            className={chipClass(hideSeen, "sm")}
          >
            {hideSeen ? "✓ " : ""}Ocultar las que ya viste ({seenCount})
          </button>
        )}
      </div>

      {visible.length === 0 && !hasMore ? (
        <p className="text-sm text-muted-foreground animate-in fade-in duration-300">
          Ya viste todas las de esta búsqueda.
        </p>
      ) : (
        <PosterSheet>
          {visible.map(({ movie, position }, i) => {
            const isFirstBatch = position < initialMovies.length;
            const tile = (
              <PosterTile
                index={isFirstBatch ? i : 0}
                animated={isFirstBatch && position >= restoredCount}
                href={`${kind === "tv" ? "/series" : "/movies"}/${movie.id}`}
                title={movie.title}
                subtitle={movie.release_date?.slice(0, 4)}
                imageUrl={getPosterUrl(movie.poster_path, "w342")}
                seen={seenSet.has(String(movie.id))}
                rating={movie.vote_average}
                overview={movie.overview}
                rentOrBuyOnly={movie.rentOrBuyOnly}
              />
            );
            return isFirstBatch || position < restoredCount ? (
              <Fragment key={movie.id}>{tile}</Fragment>
            ) : (
              <RevealOnScroll
                key={movie.id}
                delayMs={(i % SHEET_COLUMNS) * REVEAL_STAGGER_MS}
                // El póster crece al pasar el mouse: sin esto lo tapa el vecino
                className="hover:z-10 focus-within:z-10"
              >
                {tile}
              </RevealOnScroll>
            );
          })}
          {loading && <PosterTileSkeletons count={loadingTiles} />}
        </PosterSheet>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p className="text-sm text-destructive">No se pudieron cargar más {noun[1]}.</p>
          <Button variant="outline" onClick={loadMore}>
            Reintentar
          </Button>
        </div>
      )}

      <div ref={sentinelRef} aria-hidden />
    </div>
  );
}
