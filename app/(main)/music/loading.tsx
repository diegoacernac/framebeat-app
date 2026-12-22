import { PosterSheetSkeleton } from "@/components/media/PosterSheet";
import { Skeleton } from "@/components/ui/skeleton";

// Música: título, buscador y portadas de borde a borde
export default function Loading() {
  return (
    <main role="status" aria-label="Cargando música" className="flex-1 overflow-x-clip">
      <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-8 lg:max-w-page">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-3 w-40" />
        <PosterSheetSkeleton shape="square" />
      </div>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
