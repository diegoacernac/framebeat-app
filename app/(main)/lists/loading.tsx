import { Skeleton } from "@/components/ui/skeleton";
import shelfStyles from "@/components/lists/shelf.module.css";

const SHELVES = 2;
const TAPE_HEIGHTS = ["92%", "88%", "100%", "96%", "88%", "92%", "100%", "88%", "96%"];

export default function Loading() {
  return (
    <main data-wall role="status" aria-label="Cargando listas" className="w-full flex-1 pb-16">
      <div className="flex items-center justify-between gap-4 px-[var(--gutter)] pt-6 sm:pt-8">
        <Skeleton className="h-10 w-52 sm:h-12" />
        <Skeleton className="h-9 w-24" />
      </div>
      {Array.from({ length: SHELVES }, (_, shelf) => (
        <div key={shelf} className="pt-8">
          <div className={shelfStyles.tapes}>
            {TAPE_HEIGHTS.map((height, i) => (
              <Skeleton key={i} className="w-13 shrink-0" style={{ height }} />
            ))}
          </div>
          <div className={shelfStyles.board}>
            <Skeleton className="h-8 w-44" />
          </div>
        </div>
      ))}
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
