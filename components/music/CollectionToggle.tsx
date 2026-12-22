import { CheckIcon, PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Botón redondo sobre una portada: + guarda el álbum y ✓ lo quita
export function CollectionToggle({
  title,
  isSaved,
  isSaving,
  onToggle,
}: {
  title: string;
  isSaved: boolean;
  isSaving: boolean;
  onToggle: () => void;
}) {
  const Icon = isSaved ? CheckIcon : PlusIcon;
  return (
    <Button
      type="button"
      size="icon-lg"
      disabled={isSaving}
      onClick={onToggle}
      aria-pressed={isSaved}
      aria-label={`${title} en tu colección`}
      title={isSaved ? "Quitar de tu colección" : "Guardar en tu colección"}
      className={cn(
        "rounded-full hover:border-transparent hover:bg-primary hover:text-primary-foreground",
        isSaved ? "bg-primary text-primary-foreground" : "border-white/45 bg-black/60 text-white"
      )}
    >
      <Icon size={16} weight="bold" />
    </Button>
  );
}
