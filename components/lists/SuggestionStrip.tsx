import { CatalogImage } from "@/components/ui/catalog-image";
import { getPosterUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

export type PreviewGroup = {
  key: string;
  title: string;
  total: number;
  items: { id: number; title: string; posterPath: string | null }[];
};

const FRAME_COUNT = 8;

// Un póster de cada grupo por turno: si no, el primero llenaría la tira
function pickPosters(groups: PreviewGroup[]) {
  const longest = Math.max(0, ...groups.map(({ items }) => items.length));
  const byTurns = Array.from({ length: longest }, (_, turn) => groups.flatMap(({ items }) => items[turn] ?? [])).flat();
  return [...new Map(byTurns.map((item) => [item.id, item])).values()].slice(0, FRAME_COUNT);
}

function getNote(groups: PreviewGroup[], isLoading: boolean, hasText: boolean) {
  if (!hasText) return "Escribe un director, una saga, un género o una década, y aquí verás qué te vamos a sugerir.";
  if (isLoading) return "Buscando sugerencias…";
  if (groups.length > 0) return `Te sugeriremos: ${groups.map(({ title, total }) => `${title} (${total})`).join(" · ")}`;
  return "No reconocemos nada en el nombre. Prueba con «Maratón Nolan», «Harry Potter» o «Noche de terror». También puedes crearla y añadir títulos a mano.";
}

// Vista previa al crear una lista: cuadros vacíos que se llenan con pósters
export function SuggestionStrip({
  groups,
  isLoading,
  hasText,
}: {
  groups: PreviewGroup[];
  isLoading: boolean;
  hasText: boolean;
}) {
  const posters = pickPosters(groups);

  return (
    <section className="space-y-4">
      <p aria-live="polite" className="px-[var(--gutter)] text-sm text-muted-foreground">
        {getNote(groups, isLoading, hasText)}
      </p>
      <ul className="grid grid-cols-4 min-[50rem]:grid-cols-8">
        {Array.from({ length: FRAME_COUNT }, (_, i) => {
          const poster = posters[i];
          const imageUrl = poster && getPosterUrl(poster.posterPath);
          return (
            <li
              key={poster?.id ?? `vacio-${i}`}
              aria-hidden={!poster}
              className={cn(
                "relative aspect-[2/3] overflow-hidden bg-foreground/[0.06] odd:bg-foreground/[0.1]",
                isLoading && "animate-pulse"
              )}
            >
              {imageUrl ? (
                <CatalogImage
                  src={imageUrl}
                  alt={poster.title}
                  title={poster.title}
                  fill
                  sizes="(min-width: 50rem) 13vw, 25vw"
                  className="object-cover"
                />
              ) : (
                poster && <span className="flex h-full items-center justify-center p-2 text-center text-xs">{poster.title}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
