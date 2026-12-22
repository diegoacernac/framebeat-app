"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { sectionTitleClass } from "@/components/layout/FullSection";
import type { PlatformOption } from "@/lib/platforms";
import { cn } from "@/lib/utils";

function withToggled(ids: Set<number>, id: number) {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
}

// Las plataformas que pagas: salen primero en "Dónde verla" y sirven de filtro
// en Inicio. Cada toque se guarda al instante.
export function MyPlatforms({
  options,
  initialSelectedIds,
}: {
  options: PlatformOption[];
  initialSelectedIds: number[];
}) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState(() => new Set(initialSelectedIds));
  const [savingIds, setSavingIds] = useState<Set<number>>(() => new Set());
  const [hasError, setHasError] = useState(false);

  async function toggle(id: number) {
    const method = selectedIds.has(id) ? "DELETE" : "PUT";
    setHasError(false);
    setSelectedIds((ids) => withToggled(ids, id));
    setSavingIds((ids) => withToggled(ids, id));

    const isSaved = await fetch(`/api/platforms/${id}`, { method })
      .then((res) => res.ok)
      .catch(() => false);

    setSavingIds((ids) => withToggled(ids, id));
    if (isSaved) {
      // Inicio y las fichas ya visitadas guardan la selección anterior
      router.refresh();
      return;
    }
    setSelectedIds((ids) => withToggled(ids, id));
    setHasError(true);
  }

  return (
    <section className="space-y-4">
      <h2 className={sectionTitleClass}>Mis plataformas</h2>
      <p className="max-w-[68ch] font-sans text-sm text-muted-foreground">
        Marca las que pagas: salen primero en «Dónde verla» y puedes filtrar por ellas en Inicio.
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map(({ id, name, logoUrl }) => {
          const isSelected = selectedIds.has(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isSelected}
              disabled={savingIds.has(id)}
              onClick={() => toggle(id)}
              className={cn(
                "flex h-11 items-center gap-2.5 border pl-1.5 pr-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isSelected
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-foreground/20 text-foreground/80 hover:border-foreground/60 hover:text-foreground"
              )}
            >
              {logoUrl && <Image src={logoUrl} alt="" width={32} height={32} className="rounded-md" />}
              {name}
              {isSelected && <CheckIcon size={14} weight="bold" />}
            </button>
          );
        })}
      </div>
      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          No se pudo guardar. Intenta de nuevo.
        </p>
      )}
    </section>
  );
}
