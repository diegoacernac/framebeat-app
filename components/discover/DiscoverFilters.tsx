"use client";

import { useState, type ReactNode } from "react";
import { FunnelSimpleIcon, ShuffleIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { chipClass } from "@/components/ui/chip";
import { Spinner } from "@/components/ui/spinner";
import { useDiscoverFilters } from "@/hooks/useDiscoverFilters";
import { MOODS, type DiscoverFilterValues } from "@/lib/discover";
import { cn } from "@/lib/utils";
import { getExtraFilters, hasOnlyMyPlatforms, QUICK_MOOD_IDS } from "./filter-options";
import { FiltersPanel } from "./FiltersPanel";
import { useHideSeen } from "./HideSeenProvider";
import { KindSwitch } from "./KindSwitch";
import styles from "./explore.module.css";

export type DiscoverFiltersProps = {
  titleAs: "h1" | "h2";
  initialValues: DiscoverFilterValues;
  // Filtros de la URL actual, como query string
  urlQuery: string;
  // Las que marcó en su perfil; vacío si no marcó ninguna o no hay sesión
  myPlatformIds: number[];
  // null si no se pudieron cargar los resultados
  totalResults: number | null;
  canShuffle: boolean;
  canHideSeen: boolean;
};

type ToolbarProps = Omit<DiscoverFiltersProps, "urlQuery"> & {
  search: ReactNode;
  // Hay un título escrito: los resultados son los de esa búsqueda
  isSearching: boolean;
};

const quickMoods = MOODS.filter(({ id }) => QUICK_MOOD_IDS.includes(id)).sort(
  (a, b) => QUICK_MOOD_IDS.indexOf(a.id) - QUICK_MOOD_IDS.indexOf(b.id)
);

// Si la URL cambia por fuera (clic en "Inicio", atrás), los filtros arrancan de
// nuevo con los de la URL; si no, seguirían mostrando los anteriores.
export function DiscoverFilters({ urlQuery, ...toolbar }: ToolbarProps & { urlQuery: string }) {
  const [appliedQuery, setAppliedQuery] = useState(urlQuery);
  const [knownUrlQuery, setKnownUrlQuery] = useState(urlQuery);
  const [resetCount, setResetCount] = useState(0);

  if (urlQuery !== knownUrlQuery) {
    setKnownUrlQuery(urlQuery);
    if (urlQuery !== appliedQuery) {
      setAppliedQuery(urlQuery);
      setResetCount((count) => count + 1);
    }
  }

  return <FiltersToolbar key={resetCount} {...toolbar} onApply={setAppliedQuery} />;
}

function FiltersToolbar({
  titleAs: Title,
  initialValues,
  myPlatformIds,
  totalResults,
  canShuffle,
  canHideSeen,
  search,
  isSearching,
  onApply,
}: ToolbarProps & { onApply: (query: string) => void }) {
  const { values, update, shuffle, isUpdating, isShuffling } = useDiscoverFilters(initialValues, onApply);
  const { hideSeen, setHideSeen } = useHideSeen();
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const isOnlyMine = hasOnlyMyPlatforms(values.providers, myPlatformIds);
  const visibleMoods = quickMoods.filter(({ tv }) => values.kind === "movie" || tv);
  const extras = getExtraFilters(values, myPlatformIds);
  const activeCount =
    extras.length + Number(isOnlyMine) + Number(QUICK_MOOD_IDS.includes(values.mood)) + Number(hideSeen);

  return (
    // data-pending: DiscoverResults lo detecta con CSS para atenuar los resultados viejos
    <div className={styles.toolbar} data-pending={isUpdating || isShuffling || undefined}>
      <Title className={cn(sectionTitleClass, styles.title)}>¿Qué vemos?</Title>
      <div className={styles.search}>{search}</div>
      <KindSwitch kind={values.kind} onChange={(kind) => update({ kind })} className={styles.kind} />

      <div className={styles.strip}>
        <button
          type="button"
          onClick={() => setIsPanelOpen(true)}
          aria-haspopup="dialog"
          className={cn(chipClass(false, "lg"), "border-popover bg-popover text-foreground")}
        >
          <FunnelSimpleIcon size={18} />
          Filtros{activeCount > 0 && ` (${activeCount})`}
        </button>
        <KindSwitch
          kind={values.kind}
          onChange={(kind) => update({ kind })}
          className={cn("h-11", styles.stripKind)}
        />
        {extras.map(({ key, label, cleared }) => (
          <button
            key={key}
            type="button"
            onClick={() => update(cleared)}
            aria-label={`Quitar filtro: ${label}`}
            className={chipClass(true, "lg")}
          >
            {label}
            <XIcon size={14} />
          </button>
        ))}
        {hideSeen && (
          <button
            type="button"
            onClick={() => setHideSeen(false)}
            aria-label="Volver a mostrar las que ya viste"
            className={chipClass(true, "lg")}
          >
            Sin las que ya vi
            <XIcon size={14} />
          </button>
        )}
        {myPlatformIds.length > 0 && (
          <button
            type="button"
            onClick={() => update({ providers: isOnlyMine ? [] : myPlatformIds })}
            aria-pressed={isOnlyMine}
            className={chipClass(isOnlyMine, "lg")}
          >
            En mis plataformas
          </button>
        )}
        {visibleMoods.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => update({ mood: id === values.mood ? "" : id })}
            aria-pressed={id === values.mood}
            className={chipClass(id === values.mood, "lg")}
          >
            {label}
          </button>
        ))}
      </div>

      {canShuffle && !isSearching && (
        <button
          type="button"
          onClick={shuffle}
          disabled={isShuffling}
          title="Otra tanda al azar con los mismos filtros"
          className={cn(chipClass(false, "lg"), styles.shuffle)}
        >
          {isShuffling ? <Spinner size={18} /> : <ShuffleIcon size={18} />}
          Mezclar
        </button>
      )}

      {isPanelOpen && (
        <FiltersPanel
          values={values}
          myPlatformIds={myPlatformIds}
          totalResults={totalResults}
          isUpdating={isUpdating}
          canHideSeen={canHideSeen}
          onChange={update}
          onClose={() => setIsPanelOpen(false)}
        />
      )}
    </div>
  );
}
