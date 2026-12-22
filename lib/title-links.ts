import { tmdbFetch } from "@/lib/tmdb";

const WIKIDATA_ENTITY = "https://www.wikidata.org/wiki/Special:EntityData";
// 30 días: el id de un título en cada servicio casi nunca cambia
const REVALIDATE_SECONDS = 30 * 86400;
const TIMEOUT_MS = 5000;

export type MediaKind = "movie" | "tv";
type Service = "netflix" | "disney" | "appleTv";
export type TitleLinks = Partial<Record<Service, string>>;

// Propiedad de Wikidata que guarda el id del título en cada servicio, y la
// dirección de su ficha
const SERVICES: Record<Service, Record<MediaKind, { property: string; baseUrl: string }>> = {
  netflix: {
    movie: { property: "P1874", baseUrl: "https://www.netflix.com/title/" },
    tv: { property: "P1874", baseUrl: "https://www.netflix.com/title/" },
  },
  disney: {
    movie: { property: "P7595", baseUrl: "https://www.disneyplus.com/movies/wp/" },
    tv: { property: "P7596", baseUrl: "https://www.disneyplus.com/series/wp/" },
  },
  appleTv: {
    movie: { property: "P9586", baseUrl: "https://tv.apple.com/pe/movie/" },
    tv: { property: "P9751", baseUrl: "https://tv.apple.com/pe/show/" },
  },
};

type Claim = {
  rank: "preferred" | "normal" | "deprecated";
  mainsnak: { datavalue?: { value: unknown } };
};
type Claims = Record<string, Claim[] | undefined>;

async function getClaims(entityId: string): Promise<Claims> {
  // Los datos completos del título en una consulta: pedir cada id por separado
  // a su API choca con el límite de consultas de Wikidata
  const res = await fetch(`${WIKIDATA_ENTITY}/${encodeURIComponent(entityId)}.json`, {
    // Wikimedia rechaza las consultas sin User-Agent
    headers: { "User-Agent": "movie-links/1.0" },
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Wikidata error: ${res.status}`);

  const data: { entities: Record<string, { claims: Claims }> } = await res.json();
  // Si el elemento se fusionó con otro, la clave es la del nuevo
  return Object.values(data.entities)[0]?.claims ?? {};
}

function getServiceId(claims: Claims, property: string) {
  const candidates = claims[property] ?? [];
  const best =
    candidates.find((claim) => claim.rank === "preferred") ?? candidates.find((claim) => claim.rank === "normal");
  const id = best?.mainsnak.datavalue?.value;
  // Lo edita cualquiera: solo se acepta algo con forma de id
  return typeof id === "string" && /^[\w.-]+$/.test(id) ? id : null;
}

// Enlace a la ficha exacta del título en cada servicio. TMDB no lo da, pero sí
// el id de Wikidata, que guarda los de Netflix, Disney+ y Apple TV. Si falta
// alguno, watchLinks usa la búsqueda.
export async function getTitleLinks(kind: MediaKind, tmdbId: number): Promise<TitleLinks> {
  const { wikidata_id: entityId } = await tmdbFetch<{ wikidata_id: string | null }>(
    `/${kind}/${tmdbId}/external_ids`
  );
  if (!entityId) return {};

  const claims = await getClaims(entityId);
  const links: TitleLinks = {};
  for (const service of Object.keys(SERVICES) as Service[]) {
    const { property, baseUrl } = SERVICES[service][kind];
    const id = getServiceId(claims, property);
    if (id) links[service] = `${baseUrl}${id}`;
  }
  return links;
}
