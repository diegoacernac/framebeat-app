import { getStageTitle } from "@/lib/featured";
import type { MediaType } from "@/lib/media";
import type { PosterTint } from "@/lib/poster-tint";
import { getBackdropUrl, getMovie, getTv, resizeTmdbImage } from "@/lib/tmdb";

export type ListTitle = {
  id: string;
  type: MediaType;
  externalId: string;
  href: string;
  title: string;
  year: number | null;
  posterUrl: string | null;
  seen: boolean;
};

export type ListScene = ListTitle & {
  imageUrl: string | null;
  overview: string;
  tint: PosterTint | null;
};

// Escena de fondo a pantalla completa
export async function getFullScreenScene({ type, externalId, posterUrl }: ListTitle) {
  if (type === "album") return posterUrl;
  const id = Number(externalId);
  const title = await (type === "tv" ? getTv(id) : getMovie(id)).catch(() => null);
  return getBackdropUrl(title?.backdrop_path ?? null) ?? resizeTmdbImage(posterUrl, "original");
}

// Lo que necesita la portada de una lista. Si a un título le falta su escena,
// se usa el póster.
export async function getListScenes(items: ListTitle[]): Promise<ListScene[]> {
  return Promise.all(
    items.map(async (item) => {
      const stageTitle =
        item.type === "album" ? null : await getStageTitle(item.type, Number(item.externalId)).catch(() => null);
      return {
        ...item,
        imageUrl: stageTitle?.backdropUrl ?? item.posterUrl,
        overview: stageTitle?.overview ?? "",
        tint: stageTitle?.tint ?? null,
      };
    })
  );
}
