import { ExploreSkeleton } from "@/components/discover/ExploreSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main role="status" aria-label="Cargando resultados" className="flex-1 overflow-x-clip">
      <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-8 lg:max-w-page">
        <Skeleton className="h-8 w-40" />
        <ExploreSkeleton />
      </div>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
