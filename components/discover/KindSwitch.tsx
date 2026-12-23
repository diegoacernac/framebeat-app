import { FilmSlateIcon, TelevisionSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { segmentedGroupClass, segmentedItemClass } from "@/components/ui/segmented";
import type { DiscoverKind } from "@/lib/discover";
import { cn } from "@/lib/utils";

const KINDS: { id: DiscoverKind; label: string; icon: typeof FilmSlateIcon }[] = [
  { id: "movie", label: "Películas", icon: FilmSlateIcon },
  { id: "tv", label: "Series", icon: TelevisionSimpleIcon },
];

export function KindSwitch({
  kind,
  onChange,
  className,
}: {
  kind: DiscoverKind;
  onChange: (kind: DiscoverKind) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Tipo" className={cn(segmentedGroupClass, "shrink-0", className)}>
      {KINDS.map(({ id, label, icon: Icon }) => {
        const isActive = kind === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={isActive}
            className={segmentedItemClass(isActive)}
          >
            <Icon size={16} weight={isActive ? "fill" : "regular"} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
