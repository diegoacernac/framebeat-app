import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Cargando listas"
      className="flex min-h-[calc(100svh-var(--header-height))] flex-1 flex-col justify-end gap-7 bg-black/60"
    >
      <div className="space-y-4 px-[var(--gutter)]">
        <Skeleton className="h-16 w-2/3 min-[50rem]:h-28 min-[50rem]:w-1/2" />
        <Skeleton className="h-4 w-48" />
      </div>
      <Skeleton className="h-[42vw] w-full min-[50rem]:h-[13vw]" />
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
