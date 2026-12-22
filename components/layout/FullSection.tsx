import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const sectionTitleClass = "text-[clamp(1.75rem,3.2vw,3rem)] font-extrabold leading-none text-balance";

// Sección que en web ocupa la pantalla entera y aparece al llegar a ella
export function FullSection({
  id,
  className,
  fillsScreen = true,
  children,
}: {
  id?: string;
  className?: string;
  // false: con poco contenido, llenar la pantalla dejaría un hueco
  fillsScreen?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("flex flex-col", fillsScreen && "min-[50rem]:min-h-svh")}>
      {/* El efecto va dentro: si moviera la sección, los enlaces a su ancla
          llegarían a otra altura */}
      <div className={cn("reveal-on-enter flex flex-1 flex-col justify-center", className)}>{children}</div>
    </section>
  );
}
