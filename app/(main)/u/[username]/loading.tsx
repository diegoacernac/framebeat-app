import { StageSkeleton } from "@/components/media/StageSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Cargando perfil" className="flex-1">
      <StageSkeleton hasStrip />
      <div className="px-[var(--gutter)] py-10 min-[50rem]:py-16">
        <Skeleton className="h-10 w-72" />
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
