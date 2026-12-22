"use client";

import { sectionTitleClass } from "@/components/layout/FullSection";
import { PosterTile, PosterTileSkeletons, SHEET_SIZE } from "@/components/media/PosterSheet";
import { SearchField } from "@/components/ui/search-field";
import { useAlbumCollection } from "@/hooks/useAlbumCollection";
import { useDebouncedFetch } from "@/hooks/useDebouncedFetch";
import { useRestorableState } from "@/hooks/useRestorableState";
import type { Album } from "@/lib/apple-music";
import { CollectionToggle } from "./CollectionToggle";

const wallClass = "grid grid-cols-3 min-[50rem]:grid-cols-6";
const noteClass = "px-[var(--gutter)] text-sm";

// Buscar álbumes; sin nada escrito, lo más escuchado. Cada portada se guarda
// en la colección con su botón.
export function AlbumDiscover({
  id,
  topAlbums,
  savedIds,
}: {
  // Ancla del cuadro "Añadir álbumes" de la colección
  id: string;
  topAlbums: Album[];
  // null sin sesión: no hay dónde guardar
  savedIds: string[] | null;
}) {
  const { value: query, setValue: setQuery, isRestored } = useRestorableState("album-query", "");
  const trimmed = query.trim();
  const { data, loading, error } = useDebouncedFetch<{ results?: Album[] }>(
    trimmed ? `/api/albums/search?q=${encodeURIComponent(trimmed)}` : null
  );
  const { isSaved, isSaving, hasError, toggle } = useAlbumCollection(savedIds ?? []);
  const albums = trimmed ? data?.results ?? [] : topAlbums.slice(0, SHEET_SIZE);

  return (
    <section id={id} className="space-y-6 py-12">
      <div className="flex flex-wrap items-center gap-x-[3vw] gap-y-4 px-[var(--gutter)]">
        <h2 className={sectionTitleClass}>Descubrir</h2>
        <SearchField
          placeholder="Buscar un álbum o artista"
          label="Buscar un álbum o artista"
          value={query}
          onChange={setQuery}
        />
      </div>

      {!trimmed && topAlbums.length > 0 && (
        <p className={`${noteClass} text-muted-foreground`}>
          Lo más escuchado en Perú{savedIds?.length === 0 && ". Toca + para empezar tu colección"}
        </p>
      )}
      {hasError && (
        <p role="alert" className={`${noteClass} text-destructive`}>
          No se pudo guardar el cambio. Intenta de nuevo.
        </p>
      )}
      {!loading && error && (
        <p role="alert" className={`${noteClass} text-destructive`}>
          No se pudo buscar. Intenta de nuevo.
        </p>
      )}
      {!loading && !error && trimmed && albums.length === 0 && (
        <p className={`${noteClass} text-muted-foreground`}>Nada con “{trimmed}”.</p>
      )}

      {loading ? (
        <div role="status" aria-label="Buscando álbumes" className={wallClass}>
          <PosterTileSkeletons count={SHEET_SIZE} shape="square" />
        </div>
      ) : (
        <ul className={wallClass}>
          {albums.map((album, index) => (
            <li key={album.id} className="relative isolate hover:z-10 focus-within:z-10">
              <PosterTile
                href={`/albums/${album.id}`}
                title={album.name}
                subtitle={album.artist}
                imageUrl={album.coverUrl}
                shape="square"
                index={index}
                animated={!isRestored}
              />
              {savedIds && (
                <div className="absolute right-2 top-2 z-20">
                  <CollectionToggle
                    title={album.name}
                    isSaved={isSaved(album.id)}
                    isSaving={isSaving(album.id)}
                    onToggle={() => toggle(album.id)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
