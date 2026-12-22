import type { Album } from "@/lib/apple-music";
import { getPosterTint, type PosterTint } from "@/lib/poster-tint";

export type StageAlbum = Album & { tint: PosterTint | null };

// Los discos de la portada de Música y con cuál abre: uno distinto en cada carga
export async function getStageAlbums(albums: Album[]) {
  const stageAlbums: StageAlbum[] = await Promise.all(
    albums.map(async (album) => ({ ...album, tint: await getPosterTint(album.coverUrl) }))
  );
  return { albums: stageAlbums, openingId: albums[Math.floor(Math.random() * albums.length)]?.id };
}
