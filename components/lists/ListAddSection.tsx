"use client";

import { useState, type ReactNode } from "react";
import { FilmSlateIcon, MagnifyingGlassIcon, TelevisionSimpleIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { PosterTile, PosterTileSkeletons } from "@/components/media/PosterSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { segmentedGroupClass, segmentedItemClass } from "@/components/ui/segmented";
import { mediaKey, useAddToList, type AddableMedia } from "@/hooks/useAddToList";
import { useDebouncedFetch } from "@/hooks/useDebouncedFetch";
import type { SuggestionGroup } from "@/lib/list-suggestions";
import { getPosterUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import { AddFeedback, AddMediaButton } from "./AddMediaButton";

type Kind = "movie" | "tv";
type WallItem = AddableMedia & { rating?: number };

type SearchResult = {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  overview: string;
};
type SearchResponse = {
  results?: SearchResult[];
  studio?: { id: number; name: string; total: number; results: SearchResult[] } | null;
};

const KINDS = [
  { id: "movie", label: "Películas", icon: FilmSlateIcon },
  { id: "tv", label: "Series", icon: TelevisionSimpleIcon },
] as const;

// Dos filas de 8 en web
const WALL_SIZE = 16;
const wallClass = "grid grid-cols-3 min-[50rem]:grid-cols-8";
const noteClass = "px-[var(--gutter)] text-sm text-muted-foreground";

const toWallItem = (kind: Kind) => (result: SearchResult): WallItem => ({
  id: result.id,
  type: kind,
  title: result.title,
  year: result.release_date?.slice(0, 4) || null,
  posterPath: result.poster_path,
  overview: result.overview,
});

// Un título puede salir en varios grupos ("Dirigidas por…" y "Parecidas a…")
function mergeGroups(groups: SuggestionGroup[]): WallItem[] {
  const items = groups.flatMap((group) => group.items);
  return [...new Map(items.map((item) => [mediaKey(item.type, item.id), item])).values()];
}

// Añadir a la lista: una pared con sugerencias que, al escribir, pasa a mostrar
// los resultados
export function ListAddSection({ listId, existingKeys }: { listId: string; existingKeys: string[] }) {
  const [kind, setKind] = useState<Kind>("movie");
  const [query, setQuery] = useState("");
  const { add, isInList, isAdding, feedback } = useAddToList(listId, existingKeys);
  const trimmedQuery = query.trim();

  const renderTile = (item: WallItem, index: number) => {
    const inList = isInList(item.type, item.id);
    return (
      <li key={mediaKey(item.type, item.id)} className="relative isolate hover:z-10 focus-within:z-10">
        <div className={cn("transition-opacity", inList && "opacity-40")}>
          <PosterTile
            href={`${item.type === "tv" ? "/series" : "/movies"}/${item.id}`}
            title={item.title}
            subtitle={item.year ?? undefined}
            imageUrl={getPosterUrl(item.posterPath)}
            rating={item.rating}
            overview={item.overview}
            isLabeledOnTouch
            index={index}
            animated
          />
        </div>
        <div className="absolute right-2 top-2 z-20">
          <AddMediaButton
            title={item.title}
            inList={inList}
            adding={isAdding(item.type, item.id)}
            onAdd={() => add(item)}
          />
        </div>
      </li>
    );
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-[3vw] gap-y-4 px-[var(--gutter)]">
        <h2 className={sectionTitleClass}>Añadir</h2>
        <div role="group" aria-label="Tipo" className={cn(segmentedGroupClass, "ml-auto min-[50rem]:order-last min-[50rem]:ml-0")}>
          {KINDS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setKind(id)}
              aria-pressed={kind === id}
              className={segmentedItemClass(kind === id)}
            >
              <Icon size={15} weight={kind === id ? "fill" : "regular"} />
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full min-[50rem]:w-auto min-[50rem]:flex-1">
          <MagnifyingGlassIcon
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder={kind === "tv" ? "Buscar una serie" : "Buscar una película"}
            aria-label={kind === "tv" ? "Buscar una serie para añadir" : "Buscar una película para añadir"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 px-11 text-base md:h-12 md:text-base"
          />
          {/* Los resultados se quedan al añadir (para elegir varios de la misma
              búsqueda): se limpian a mano */}
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-0 top-0 flex size-12 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <XIcon size={16} />
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="px-[var(--gutter)]">
          <AddFeedback feedback={feedback} />
        </div>
      )}

      {/* Las sugerencias siguen montadas para no volver a pedirlas al borrar */}
      <div hidden={trimmedQuery !== ""} className="space-y-4">
        <SuggestionWall listId={listId} renderTile={renderTile} />
      </div>
      {trimmedQuery && <SearchWall kind={kind} query={trimmedQuery} renderTile={renderTile} />}
    </>
  );
}

type RenderTile = (item: WallItem, index: number) => ReactNode;

function SuggestionWall({ listId, renderTile }: { listId: string; renderTile: RenderTile }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { data, loading } = useDebouncedFetch<{ groups?: SuggestionGroup[] }>(`/api/lists/${listId}/suggestions`, 0);
  const groups = data?.groups ?? [];
  const items = mergeGroups(groups);

  if (loading) return <WallSkeleton count={WALL_SIZE} />;
  // Título genérico y lista vacía: no hay de dónde sugerir
  if (items.length === 0) return <p className={noteClass}>Busca un título para empezar.</p>;

  return (
    <>
      <p className={noteClass}>{groups.map((group) => group.title).join(" · ")}</p>
      {/* 16 no llena las filas de 3 del móvil: ahí se muestran 15 */}
      <ul className={cn(wallClass, !isExpanded && "max-[50rem]:[&>:nth-child(16)]:hidden")}>
        {(isExpanded ? items : items.slice(0, WALL_SIZE)).map(renderTile)}
      </ul>
      {!isExpanded && items.length > WALL_SIZE && (
        <div className="px-[var(--gutter)]">
          <Button variant="outline" size="lg" onClick={() => setIsExpanded(true)}>
            Más sugerencias
          </Button>
        </div>
      )}
    </>
  );
}

function SearchWall({ kind, query, renderTile }: { kind: Kind; query: string; renderTile: RenderTile }) {
  const searchUrl = kind === "tv" ? "/api/series/search" : "/api/movies/search";
  const { data, loading, error } = useDebouncedFetch<SearchResponse>(`${searchUrl}?q=${encodeURIComponent(query)}`);

  if (loading) return <WallSkeleton count={WALL_SIZE / 2} />;
  if (error) return <p className="px-[var(--gutter)] text-sm text-destructive">No se pudo buscar. Intenta de nuevo.</p>;

  // "marvel" → primero las de Marvel Studios (ideal para armar una lista de
  // la saga de una vez), después los resultados por título sin repetir
  const studio = data?.studio ?? null;
  const studioIds = new Set(studio?.results.map((result) => result.id));
  const results = (data?.results ?? []).filter((result) => !studioIds.has(result.id));
  if (!studio && results.length === 0) return <p className={noteClass}>Nada con “{query}”.</p>;

  return (
    <div className="space-y-4">
      {studio && (
        <>
          <p className={noteClass}>
            <b className="text-foreground">{studio.name}</b> · {studio.total} películas
          </p>
          <ul className={wallClass}>{studio.results.map(toWallItem(kind)).map(renderTile)}</ul>
        </>
      )}
      {studio && results.length > 0 && <p className={noteClass}>Por título</p>}
      {results.length > 0 && <ul className={wallClass}>{results.map(toWallItem(kind)).map(renderTile)}</ul>}
    </div>
  );
}

function WallSkeleton({ count }: { count: number }) {
  return (
    <div role="status" aria-label="Cargando títulos" className={wallClass}>
      <PosterTileSkeletons count={count} />
    </div>
  );
}
