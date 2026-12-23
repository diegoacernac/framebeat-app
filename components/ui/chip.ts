import { cn } from "@/lib/utils";

// Chip seleccionable (filtros de ¿Qué vemos?, temporadas).
// Un solo estilo: activo = relleno ámbar sólido (se distingue de un vistazo
// aunque haya muchos); inactivo = borde suave que se aclara al pasar.
export function chipClass(active: boolean, size: "md" | "lg" = "md") {
  return cn(
    "shrink-0 border transition-colors disabled:cursor-not-allowed disabled:opacity-35",
    size === "md" && "px-3 py-1 text-sm",
    // 44 px en móvil: lo mínimo cómodo para el dedo
    size === "lg" && "inline-flex h-11 items-center gap-2 whitespace-nowrap px-3.5 text-sm min-[50rem]:h-10",
    active
      ? "border-primary bg-primary font-medium text-primary-foreground"
      : "border-foreground/20 text-foreground/80 hover:border-foreground/60 hover:text-foreground disabled:hover:border-foreground/20 disabled:hover:text-foreground/80"
  );
}
