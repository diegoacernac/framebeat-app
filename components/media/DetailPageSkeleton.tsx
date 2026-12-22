import { StageSkeleton } from "./StageSkeleton";

// Primera pantalla de /movies/[id] y /series/[id]; el resto queda más abajo
export function DetailPageSkeleton() {
  return (
    <div role="status" aria-label="Cargando">
      <StageSkeleton hasStrip />
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
