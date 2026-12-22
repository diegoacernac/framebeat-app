import { discoverMedia } from "@/lib/tmdb";
import { parseDiscoverParams, type DiscoverSearchParams } from "@/lib/discover";
import { getSeenIds } from "@/lib/seen";
import { getUserPlatformIds } from "@/lib/user-platforms";
import { markRentOrBuyOnly } from "@/lib/rental";
import { MediaSearch } from "@/components/media/MediaSearch";
import { DiscoverFilters } from "./DiscoverFilters";
import { DiscoverResults } from "./DiscoverResults";

type DiscoverFiltersInput = Omit<Parameters<typeof discoverMedia>[0], "page">;

export type ExploreSearchParams = DiscoverSearchParams & {
  page?: string;
  shuffle?: string;
  r?: string;
};

// "Mezclar": elige una página al azar entre las que existen para estos filtros.
// Primero preguntamos cuántas páginas hay realmente, así el azar respeta el
// pool real en vez de un rango fijo inventado.
async function discoverRandomPage(filters: DiscoverFiltersInput) {
  const first = await discoverMedia({ ...filters, page: 1 });
  const maxPage = Math.min(first.totalPages, 20); // ~400 resultados como techo
  const page = Math.floor(Math.random() * maxPage) + 1;
  const result = page === 1 ? first : await discoverMedia({ ...filters, page });
  return { result, page };
}

async function discoverTitles(params: ExploreSearchParams) {
  const { kind, filters } = parseDiscoverParams(params);
  const startPage = Math.max(1, Number(params.page) || 1);
  const { result, page } =
    params.shuffle === "1"
      ? await discoverRandomPage(filters)
      : { result: await discoverMedia({ ...filters, page: startPage }), page: startPage };

  return {
    movies: await markRentOrBuyOnly(kind, result.results),
    page,
    totalPages: result.totalPages,
    totalResults: result.totalResults,
  };
}

// Buscador, filtros y pósters de "¿Qué vemos?". Lo usan Inicio (debajo de la
// portada) y /discover (visitantes y enlaces por director o actor). Debe ir en
// un contenedor con overflow-x-clip (ver PosterSheet).
export async function ExploreSection({
  params,
  userId,
}: {
  params: ExploreSearchParams;
  userId: string | null;
}) {
  const { kind, filters, people, mood, hasFilters } = parseDiscoverParams(params);

  // En paralelo: no dependen uno del otro
  const [discovered, seen, myPlatformIds] = await Promise.all([
    discoverTitles(params).catch(() => null),
    getSeenIds(userId ? [userId] : [], kind),
    userId ? getUserPlatformIds(userId) : [],
  ]);
  const seenIds = [...seen];

  // Query string solo con los filtros: el scroll infinito le suma &page=N
  const filterQuery = new URLSearchParams(
    Object.entries({
      type: params.type,
      avail: params.avail,
      providers: params.providers,
      mood: params.mood,
      acclaimed: params.acclaimed,
      decade: params.decade,
      runtime: params.runtime,
      people: params.people,
    }).filter((entry): entry is [string, string] => Boolean(entry[1]))
  ).toString();
  // Nueva búsqueda o nuevo "Mezclar" (cambia r) → reinicia la lista acumulada
  const searchKey = `${filterQuery}|${params.r ?? ""}|${discovered?.page}`;

  return (
    // group/discover: mientras DiscoverFilters navega (data-pending), los
    // resultados se atenúan vía CSS (ver DiscoverResults)
    <div className="group/discover">
      <MediaSearch
        kind={kind}
        seenIds={seenIds}
        hasFilters={hasFilters}
        filters={
          <DiscoverFilters
            urlQuery={filterQuery}
            initialKind={kind}
            initialAvailable={filters.available}
            initialProviders={filters.providers}
            myPlatformIds={myPlatformIds}
            initialMood={mood}
            initialAcclaimed={filters.acclaimed}
            initialDecade={filters.decade}
            initialRuntime={filters.runtime}
            initialPeople={people}
            // Siempre plegados al entrar: primero se ven las películas
            initialCollapsed
          />
        }
      >
        {discovered ? (
          <DiscoverResults
            key={searchKey}
            searchKey={searchKey}
            initialMovies={discovered.movies}
            startPage={discovered.page}
            totalPages={discovered.totalPages}
            totalResults={discovered.totalResults}
            filterQuery={filterQuery}
            shuffled={params.shuffle === "1"}
            seenIds={seenIds}
            kind={kind}
            popular={!hasFilters}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            No se pudieron cargar resultados. Intenta de nuevo.
          </p>
        )}
      </MediaSearch>
    </div>
  );
}
