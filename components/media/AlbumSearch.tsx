"use client";

import { Input } from "@/components/ui/input";
import { SectionLabel } from "@/components/ui/section-label";
import { useDebouncedFetch } from "@/hooks/useDebouncedFetch";
import { useRestorableState } from "@/hooks/useRestorableState";
import type { Album } from "@/lib/apple-music";
import { PosterSheet, PosterSheetSkeleton, PosterTile, SHEET_SIZE } from "./PosterSheet";

export function AlbumSearch({ topAlbums }: { topAlbums: Album[] }) {
  const { value: query, setValue: setQuery, isRestored } = useRestorableState("album-query", "");
  const trimmed = query.trim();
  const { data, loading, error } = useDebouncedFetch<{ results?: Album[] }>(
    trimmed ? `/api/albums/search?q=${encodeURIComponent(trimmed)}` : null
  );
  const albums = trimmed ? data?.results ?? [] : topAlbums.slice(0, SHEET_SIZE);

  return (
    <div className="space-y-6">
      <Input
        placeholder="Buscar álbumes o artistas..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {!trimmed && topAlbums.length > 0 && (
        <SectionLabel as="p">Lo más escuchado en Perú</SectionLabel>
      )}

      {loading ? (
        <PosterSheetSkeleton shape="square" />
      ) : (
        <PosterSheet>
          {albums.map((album, i) => (
            <PosterTile
              key={album.id}
              index={i}
              shape="square"
              animated={!isRestored}
              href={`/albums/${album.id}`}
              title={album.name}
              subtitle={album.artist}
              imageUrl={album.coverUrl}
            />
          ))}
        </PosterSheet>
      )}

      {!loading && error && (
        <p className="text-sm text-destructive">
          No se pudo buscar. Intenta de nuevo.
        </p>
      )}

      {!loading && !error && trimmed && albums.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No se encontraron álbumes.
        </p>
      )}
    </div>
  );
}
