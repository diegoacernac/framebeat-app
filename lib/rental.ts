import {
  getMovieWatchProviders,
  getTvWatchProviders,
  type TmdbMovieSearchResult,
  type WatchProvidersByCountry,
} from "@/lib/tmdb";
import type { DiscoverKind } from "@/lib/discover";

export type DiscoverTitle = TmdbMovieSearchResult & { rentOrBuyOnly: boolean };

// Si además está en alguna suscripción o gratis, no cuenta: se puede ver sin
// pagar aparte
function isRentOrBuyOnly(providers: WatchProvidersByCountry | null) {
  if (!providers) return false;
  const included = [providers.flatrate, providers.free, providers.ads].some((p) => p?.length);
  const paid = [providers.rent, providers.buy].some((p) => p?.length);
  return paid && !included;
}

// /discover de TMDB no dice cómo se ofrece cada título: hay que preguntarlo
// uno por uno (respuestas en caché 1 h, ver tmdbFetch). Si una consulta falla,
// ese título queda sin marcar en vez de tumbar toda la página.
export async function markRentOrBuyOnly(
  kind: DiscoverKind,
  titles: TmdbMovieSearchResult[]
): Promise<DiscoverTitle[]> {
  const getProviders = kind === "tv" ? getTvWatchProviders : getMovieWatchProviders;
  return Promise.all(
    titles.map(async (title) => ({
      ...title,
      rentOrBuyOnly: isRentOrBuyOnly(await getProviders(title.id).catch(() => null)),
    }))
  );
}
