import { StageSkeleton } from "@/components/media/StageSkeleton";

export default function Loading() {
  return (
    <main role="status" aria-label="Cargando lista" className="w-full flex-1">
      <StageSkeleton hasStrip />
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
