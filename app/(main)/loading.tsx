import { ExploreSkeleton } from "@/components/discover/ExploreSkeleton";
import { StageSkeleton } from "@/components/media/StageSkeleton";

// Inicio: portada con la tira de títulos y, debajo, "¿Qué vemos?"
export default function Loading() {
  return (
    <main role="status" aria-label="Cargando inicio" className="flex-1 overflow-x-clip">
      <StageSkeleton hasStrip />
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:p-8 lg:max-w-page">
        <ExploreSkeleton />
      </div>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
