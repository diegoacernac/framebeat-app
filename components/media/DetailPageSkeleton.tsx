import { Skeleton } from "@/components/ui/skeleton";
import { PosterRowSkeleton } from "./PosterRowSkeleton";
import { StageSkeleton } from "./StageSkeleton";

// Imita la estructura de /movies/[id] y /series/[id] con las MISMAS medidas,
// así al llegar el contenido real nada salta de lugar.
export function DetailPageSkeleton() {
  return (
    <div role="status" aria-label="Cargando">
      <StageSkeleton />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-8 sm:px-8 lg:max-w-6xl">
        {/* Dónde ver */}
        <section className="mt-8 space-y-4">
          <Skeleton className="h-6 w-44" />
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-28" />
            ))}
          </div>
        </section>

        {/* Reparto: tarjetas de retrato, igual que CastRow */}
        <section className="mt-8">
          <Skeleton className="mb-4 h-3 w-16" />
          <PosterRowSkeleton title={false} />
        </section>

        <span className="sr-only">Cargando…</span>
      </main>
    </div>
  );
}
