import type { ReactNode } from "react";
import { FullSection } from "@/components/layout/FullSection";

// Segunda pantalla de las fichas: dónde verla a la izquierda y la entrada para
// calificar a la derecha, con las reseñas al ras inferior. En móvil las reseñas van después de la entrada.
export function WatchAndRate({
  id,
  providers,
  ticket,
  reviews,
}: {
  // Ancla del atajo "Calificar" de la cabecera
  id: string;
  providers: ReactNode;
  ticket: ReactNode;
  reviews: ReactNode;
}) {
  return (
    <FullSection id={id} className="px-[var(--gutter)] py-12">
      <div className="grid gap-x-[4vw] gap-y-10 min-[50rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[50rem]:grid-rows-[auto_1fr]">
        <div>{providers}</div>
        <div className="min-w-0 space-y-5 min-[50rem]:col-start-2 min-[50rem]:row-span-2 min-[50rem]:row-start-1">
          {ticket}
        </div>
        <div className="self-end">{reviews}</div>
      </div>
    </FullSection>
  );
}
