import { discoverMedia } from "@/lib/tmdb";
import { parseDiscoverParams, type DiscoverSearchParams } from "@/lib/discover";
import { getSeenIds } from "@/lib/seen";
import { getUserPlatformIds } from "@/lib/user-platforms";
import { markRentOrBuyOnly } from "@/lib/rental";
import { MediaSearch } from "@/components/media/MediaSearch";
import { DiscoverResults } from "./DiscoverResults";
import { HideSeenProvider } from "./HideSeenProvider";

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

// Título, buscador, filtros y pósters de "¿Qué vemos?". Lo usan Inicio (debajo de la
// portada) y /discover (visitantes y enlaces por director o actor). Debe ir en
// un contenedor con overflow-x-clip (ver PosterSheet).
export async function ExploreSection({
  titleAs,
  params,
  userId,
}: {
  titleAs: "h1" | "h2";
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
      <HideSeenProvider>
        <MediaSearch
          kind={kind}
          seenIds={seenIds}
          hasFilters={hasFilters}
          filters={{
            titleAs,
            initialValues: {
              kind,
              available: filters.available,
              providers: filters.providers,
              mood,
              acclaimed: filters.acclaimed,
              decade: filters.decade,
              runtime: filters.runtime,
              people,
            },
            urlQuery: filterQuery,
            myPlatformIds,
            totalResults: discovered?.totalResults ?? null,
            canShuffle: (discovered?.totalPages ?? 0) > 1,
            canHideSeen: seenIds.length > 0,
          }}
        >
          {discovered ? (
            <DiscoverResults
              key={searchKey}
              searchKey={searchKey}
              initialMovies={discovered.movies}
              startPage={discovered.page}
              totalPages={discovered.totalPages}
              filterQuery={filterQuery}
              seenIds={seenIds}
              kind={kind}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No se pudieron cargar resultados. Intenta de nuevo.</p>
          )}
        </MediaSearch>
      </HideSeenProvider>
    </div>
  );
}
