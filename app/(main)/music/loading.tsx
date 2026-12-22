import { PosterTileSkeletons, SHEET_SIZE } from "@/components/media/PosterSheet";
import { StageSkeleton } from "@/components/media/StageSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

// Música: portada con tira de discos y pared de carátulas
export default function Loading() {
  return (
    <main role="status" aria-label="Cargando música" className="flex-1 overflow-x-clip">
      <StageSkeleton hasStrip />
      <div className="space-y-6 py-12">
        <div className="px-[var(--gutter)]">
          <Skeleton className="h-10 w-64" />
        </div>
        <div className="grid grid-cols-3 min-[50rem]:grid-cols-6">
          <PosterTileSkeletons count={SHEET_SIZE} shape="square" />
        </div>
      </div>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
