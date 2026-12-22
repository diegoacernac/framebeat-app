import { StarIcon } from "@phosphor-icons/react/dist/ssr";
import { AnchorLink } from "@/components/ui/anchor-link";

// Atajo en la cabecera de la ficha: baja hasta el formulario de calificación.
// Si ya calificaste muestra tu nota, así se ve sin hacer scroll. Usa AnchorLink
// y no <a>: Next no reconoce la entrada que deja un ancla nativa y "atrás" fallaría.
export function RateShortcut({
  href,
  stars,
  label = "Calificar",
}: {
  href: `#${string}`;
  stars: number | null;
  label?: string;
}) {
  return (
    <AnchorLink
      href={href}
      className="inline-flex h-8 items-center gap-1.5 border border-foreground/20 bg-background/40 px-2.5 text-xs font-medium backdrop-blur transition-colors hover:border-primary hover:text-primary"
    >
      <StarIcon size={14} weight={stars ? "fill" : "regular"} className="text-primary" />
      {stars ? (
        <>
          {stars}/5 <span className="font-normal text-muted-foreground">· Tu nota</span>
        </>
      ) : (
        label
      )}
    </AnchorLink>
  );
}
