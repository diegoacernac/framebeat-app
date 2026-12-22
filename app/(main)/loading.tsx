import { ExploreSkeleton } from "@/components/discover/ExploreSkeleton";
import { StageSkeleton } from "@/components/media/StageSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

// Inicio: portada con la tira de títulos y, debajo, "¿Qué vemos?"
export default function Loading() {
  return (
    <main role="status" aria-label="Cargando inicio" className="flex-1 overflow-x-clip">
      <StageSkeleton />
      <div className="h-[8.3rem] bg-black min-[50rem]:h-40" />
      <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-8 lg:max-w-6xl">
        <Skeleton className="h-8 w-40" />
        <ExploreSkeleton />
      </div>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
