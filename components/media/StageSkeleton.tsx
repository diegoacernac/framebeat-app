import { Skeleton } from "@/components/ui/skeleton";
import { Stage } from "./Stage";

// Cabecera grande mientras carga, con las mismas medidas que la real
export function StageSkeleton({ hasStrip = false }: { hasStrip?: boolean }) {
  return (
    <Stage
      head={
        <>
          <Skeleton className="h-12 w-4/5 sm:h-16" />
          <Skeleton className="h-5 w-40" />
        </>
      }
      body={
        <>
          <Skeleton className="h-20 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-11 w-24" />
            <Skeleton className="h-11 w-36 rounded-full" />
          </div>
        </>
      }
      projection={<Skeleton className="size-full min-[50rem]:rounded-[1.25rem]" />}
      strip={hasStrip && <div className="h-[8.3rem] bg-black min-[50rem]:h-40" />}
    />
  );
}
