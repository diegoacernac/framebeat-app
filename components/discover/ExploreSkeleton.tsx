import { PosterSheetSkeleton } from "@/components/media/PosterSheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import styles from "./explore.module.css";

// Las mismas medidas que ExploreSection
export function ExploreSkeleton() {
  return (
    <div className="space-y-5">
      <div className={styles.toolbar}>
        <Skeleton className={cn("h-[clamp(1.75rem,3.2vw,3rem)] w-[8em] text-[clamp(1.75rem,3.2vw,3rem)]", styles.title)} />
        <Skeleton className={cn("h-12", styles.search)} />
        <Skeleton className={cn("w-52", styles.kind)} />
        <div className={styles.strip}>
          <Skeleton className="h-11 w-28 shrink-0 min-[50rem]:h-10" />
          <Skeleton className={cn("h-11 w-48 shrink-0", styles.stripKind)} />
          <Skeleton className="h-11 w-44 shrink-0 min-[50rem]:h-10" />
        </div>
        <Skeleton className={cn("h-11 w-28 min-[50rem]:h-10", styles.shuffle)} />
      </div>
      <PosterSheetSkeleton />
    </div>
  );
}
