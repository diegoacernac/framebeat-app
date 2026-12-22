import { Skeleton } from "@/components/ui/skeleton";
import { stageCopyClass, stageGridClass, stageProjectionClass } from "./stage-layout";

// Cabecera grande mientras carga: mismas medidas que DetailHero y HomeStage
export function StageSkeleton() {
  return (
    <section className={stageGridClass}>
      <div className={stageCopyClass}>
        <Skeleton className="h-12 w-4/5 sm:h-16" />
        <Skeleton className="h-5 w-40" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-24" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>
      </div>
      <div className={stageProjectionClass}>
        <Skeleton className="h-[58vw] w-full min-[50rem]:h-[clamp(15rem,34vw,38rem)]" />
      </div>
    </section>
  );
}
