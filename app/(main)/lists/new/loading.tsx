import { SuggestionStrip } from "@/components/lists/SuggestionStrip";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Cargando formulario"
      className="flex w-full flex-1 flex-col min-[50rem]:min-h-[calc(100svh-var(--header-height))]"
    >
      <div className="flex flex-1 flex-col justify-center gap-8 px-[var(--gutter)] py-10">
        <Skeleton className="h-16 w-3/4 min-[50rem]:h-24" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-11 w-36" />
      </div>
      <SuggestionStrip groups={[]} isLoading={false} hasText={false} />
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
