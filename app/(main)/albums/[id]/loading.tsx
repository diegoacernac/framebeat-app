import { StageSkeleton } from "@/components/media/StageSkeleton";
import { WatchAndRate } from "@/components/media/WatchAndRate";
import { Skeleton } from "@/components/ui/skeleton";

const TRACK_ROWS = 8;

export default function Loading() {
  return (
    <main role="status" aria-label="Cargando álbum" className="flex-1">
      <StageSkeleton />
      <WatchAndRate
        id="calificar"
        providers={
          <div className="space-y-3">
            <Skeleton className="h-10 w-48" />
            {Array.from({ length: TRACK_ROWS }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        }
        ticket={<Skeleton className="h-96" />}
        reviews={null}
      />
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
