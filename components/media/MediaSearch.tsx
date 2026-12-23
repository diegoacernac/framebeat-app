"use client";

import type { ReactNode } from "react";
import { BuildingsIcon } from "@phosphor-icons/react/dist/ssr";
import { DiscoverFilters, type DiscoverFiltersProps } from "@/components/discover/DiscoverFilters";
import { SearchField } from "@/components/ui/search-field";
import { SectionLabel } from "@/components/ui/section-label";
import { useDebouncedFetch } from "@/hooks/useDebouncedFetch";
import { useRestorableState } from "@/hooks/useRestorableState";
import type { DiscoverKind } from "@/lib/discover";
import { getPosterUrl } from "@/lib/tmdb";
import { PosterSheet, PosterSheetSkeleton, PosterTile } from "./PosterSheet";

type MovieResult = {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  vote_average?: number;
  overview?: string;
};

type Props = {
  kind: DiscoverKind;
  // IDs TMDB que ya viste
  seenIds: string[];
  // Hay filtros aplicados: TMDB no los combina con la búsqueda por título
  hasFilters: boolean;
  filters: DiscoverFiltersProps;
  // Lo que se explora mientras no se busca nada
  children: ReactNode;
};

// Dos filas en web, cuatro en móvil
const STUDIO_SIZE = 12;

export function MediaSearch({ kind, seenIds, hasFilters, filters, children }: Props) {
  const searchUrl = kind === "tv" ? "/api/series/search" : "/api/movies/search";
  const hrefBase = kind === "tv" ? "/series" : "/movies";
  const { value: query, setValue: setQuery, isRestored } = useRestorableState("title-query", "");
  const trimmed = query.trim();
  const { data, loading, error } = useDebouncedFetch<{
    results?: MovieResult[];
    studio?: { id: number; name: string; total: number; results: MovieResult[] } | null;
  }>(trimmed ? `${searchUrl}?q=${encodeURIComponent(trimmed)}` : null);
  // Si lo buscado es un estudio ("marvel"), sus películas van primero y los
  // resultados por título debajo, sin repetir las que ya salieron arriba
  const studio = data?.studio ?? null;
  const studioIds = new Set(studio?.results.map((m) => m.id));
  const results = (data?.results ?? []).filter((m) => !studioIds.has(m.id));
  const seenSet = new Set(seenIds);

  const renderTile = (movie: MovieResult, i: number) => (
    <PosterTile
      key={movie.id}
      index={i}
      animated={!isRestored}
      href={`${hrefBase}/${movie.id}`}
      title={movie.title}
      subtitle={movie.release_date?.slice(0, 4)}
      imageUrl={getPosterUrl(movie.poster_path)}
      rating={movie.vote_average}
      overview={movie.overview}
      seen={seenSet.has(String(movie.id))}
    />
  );

  return (
    <div className="space-y-5">
      <DiscoverFilters
        {...filters}
        isSearching={trimmed !== ""}
        search={
          <SearchField
            label="Buscar por título"
            placeholder={kind === "tv" ? "Buscar una serie" : "Buscar una película"}
            value={query}
            onChange={setQuery}
          />
        }
      />

      {!trimmed && children}

      {trimmed && hasFilters && (
        <p className="text-sm text-muted-foreground">
          Buscando por título en todo el catálogo: los filtros vuelven al borrar la búsqueda.
        </p>
      )}

      {trimmed && loading && <PosterSheetSkeleton />}

      {trimmed && !loading && (
        <>
          {studio && (
            <section className="space-y-4 animate-in fade-in duration-300">
              <div className="flex items-baseline gap-2">
                <BuildingsIcon size={16} className="self-center text-primary" />
                <h2 className="font-medium">{studio.name}</h2>
                <span className="text-sm text-muted-foreground">
                  · {studio.total} películas · las más populares
                </span>
              </div>
              <PosterSheet>{studio.results.slice(0, STUDIO_SIZE).map(renderTile)}</PosterSheet>
            </section>
          )}

          {studio && results.length > 0 && <SectionLabel as="p">Por título</SectionLabel>}

          {results.length > 0 && <PosterSheet>{results.map(renderTile)}</PosterSheet>}

          {error && (
            <p className="text-sm text-destructive">
              No se pudo buscar. Intenta de nuevo.
            </p>
          )}

          {!error && results.length === 0 && !studio && (
            <p className="text-sm text-muted-foreground">
              {kind === "tv" ? "No se encontraron series." : "No se encontraron películas."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
