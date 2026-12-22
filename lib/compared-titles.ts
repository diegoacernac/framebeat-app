import { SAME_RATING_SPREAD, type getListComparison } from "@/lib/list-compare";
import { getListScenes, type ListScene } from "@/lib/list-scenes";
import { getMediaHref } from "@/lib/media";
import { resizeTmdbImage } from "@/lib/tmdb";

export type ComparedTitle = ListScene & {
  // Nota de cada miembro que lo calificó, por su id
  stars: Record<string, number>;
  verdict: string;
};

type ComparisonRow = Awaited<ReturnType<typeof getListComparison>>["rows"][number];

function getVerdict({ byMember, spread }: ComparisonRow) {
  if (byMember.size === 0) return "Nadie la calificó todavía";
  if (spread === null) return "Falta otra nota para comparar";
  if (spread < SAME_RATING_SPREAD) return "Coinciden";
  return `${spread.toFixed(spread % 1 ? 1 : 0)}★ de diferencia`;
}

// Los títulos comparados con su escena, en el mismo orden: lo que más divide
// primero
export async function getComparedTitles(rows: ComparisonRow[]): Promise<ComparedTitle[]> {
  const scenes = await getListScenes(
    rows.map(({ mediaItemId, type, externalId, title, posterUrl }) => ({
      id: mediaItemId,
      type,
      externalId,
      href: getMediaHref(type, externalId),
      title,
      year: null,
      posterUrl: resizeTmdbImage(posterUrl, "w780"),
      seen: false,
    }))
  );
  return scenes.map((scene, i) => ({
    ...scene,
    stars: Object.fromEntries(rows[i].byMember),
    verdict: getVerdict(rows[i]),
  }));
}
