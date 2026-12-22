import { Skeleton } from "@/components/ui/skeleton";
import { StageSkeleton } from "@/components/media/StageSkeleton";

const TRACK_ROWS = 8;

export default function Loading() {
  return (
    <main role="status" aria-label="Cargando álbum" className="flex-1">
      <StageSkeleton />
      <section className="mx-auto w-full max-w-4xl space-y-3 px-4 sm:px-8 lg:max-w-page">
        <Skeleton className="h-7 w-32" />
        {Array.from({ length: TRACK_ROWS }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </section>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
