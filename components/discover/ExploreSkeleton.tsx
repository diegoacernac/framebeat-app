import { PosterSheetSkeleton } from "@/components/media/PosterSheet";
import { Skeleton } from "@/components/ui/skeleton";

// Mismo orden que ExploreSection: buscador, Películas/Series + filtros,
// resumen de lo aplicado, contador y pósters
export function ExploreSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-full" />
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="ml-auto h-9 w-28" />
        </div>
        <Skeleton className="h-4 w-48" />
      </div>
      <Skeleton className="h-3 w-36" />
      <PosterSheetSkeleton />
    </div>
  );
}
