"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { chipClass } from "@/components/ui/chip";
import { Spinner } from "@/components/ui/spinner";
import { SwitchRow } from "@/components/ui/switch-row";
import { MOODS, type DiscoverFilterValues } from "@/lib/discover";
import { PLATFORMS } from "@/lib/platforms";
import { DECADES, hasOnlyMyPlatforms, NO_FILTERS, RUNTIMES } from "./filter-options";
import { PeopleSearch } from "./PeopleSearch";
import { useHideSeen } from "./HideSeenProvider";
import styles from "./explore.module.css";

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-sm text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

// Opciones en botones; tocar la elegida la quita
function OptionChips<Id extends string | number>({
  options,
  isSelected,
  onToggle,
}: {
  options: readonly { id: Id; label: string }[];
  isSelected: (id: Id) => boolean;
  onToggle: (id: Id) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onToggle(id)}
          aria-pressed={isSelected(id)}
          className={chipClass(isSelected(id), "lg")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function getResultsLabel(total: number | null, isTv: boolean) {
  if (total === null) return "Ver resultados";
  if (total === 0) return "Nada con estos filtros";
  const noun = isTv ? ["serie", "series"] : ["película", "películas"];
  return `Ver ${total.toLocaleString("es-PE")} ${total === 1 ? noun[0] : noun[1]}`;
}

// Todos los filtros. Se monta al abrir y se aplican al momento: el botón de
// abajo solo cierra, y va diciendo cuántos títulos quedan.
export function FiltersPanel({
  values,
  myPlatformIds,
  totalResults,
  isUpdating,
  canHideSeen,
  onChange,
  onClose,
}: {
  values: DiscoverFilterValues;
  myPlatformIds: number[];
  // null si no se pudieron cargar los resultados
  totalResults: number | null;
  isUpdating: boolean;
  canHideSeen: boolean;
  onChange: (changes: Partial<DiscoverFilterValues>) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { hideSeen, setHideSeen } = useHideSeen();
  const { kind, available, providers, mood, acclaimed, decade, runtime, people } = values;
  const isTv = kind === "tv";
  const isOnlyMine = hasOnlyMyPlatforms(providers, myPlatformIds);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Cerrarlo y no solo desmontarlo: así el foco vuelve al botón que lo abrió
  function close() {
    dialogRef.current?.close();
  }

  function clearAll() {
    onChange(NO_FILTERS);
    setHideSeen(false);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Filtros"
      className={styles.panel}
      onClose={onClose}
      // Escape propio además del nativo, como en el tráiler: Chrome a veces no
      // lo cierra
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
      // Clic en el fondo oscuro
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="flex items-center justify-between py-3 pl-4 pr-2 min-[50rem]:pl-8 min-[50rem]:pr-6 min-[50rem]:pt-6">
        <h2 className="text-2xl font-extrabold">Filtros</h2>
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar filtros"
          className="flex size-11 items-center justify-center text-foreground/80 transition-colors hover:text-foreground"
        >
          <XIcon size={20} />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pb-6 min-[50rem]:px-8">
        <div>
          {myPlatformIds.length > 0 && (
            <SwitchRow
              label="Solo en mis plataformas"
              isOn={isOnlyMine}
              onChange={(isOn) => onChange({ providers: isOn ? myPlatformIds : [] })}
            />
          )}
          {canHideSeen && <SwitchRow label="Ocultar las que ya vi" isOn={hideSeen} onChange={setHideSeen} />}
          <SwitchRow
            label="Solo con dónde ver en Perú"
            isOn={available}
            onChange={(isOn) => onChange({ available: isOn })}
          />
          <SwitchRow
            label="Solo aclamadas (★ 7.5 o más)"
            isOn={acclaimed}
            onChange={(isOn) => onChange({ acclaimed: isOn })}
          />
        </div>

        <FilterGroup title="Situación">
          <OptionChips
            options={isTv ? MOODS.filter(({ tv }) => tv) : MOODS}
            isSelected={(id) => id === mood}
            onToggle={(id) => onChange({ mood: id === mood ? "" : id })}
          />
        </FilterGroup>

        {/* TMDB no filtra series por persona */}
        {!isTv && (
          <FilterGroup title="Director o actor">
            <PeopleSearch selected={people} onChange={(selected) => onChange({ people: selected })} />
          </FilterGroup>
        )}

        <FilterGroup title="Plataforma">
          <OptionChips
            options={PLATFORMS.map(({ id, name }) => ({ id: id as number, label: name }))}
            isSelected={(id) => providers.includes(id)}
            onToggle={(id) =>
              onChange({
                providers: providers.includes(id) ? providers.filter((other) => other !== id) : [...providers, id],
              })
            }
          />
        </FilterGroup>

        <FilterGroup title="Época">
          <OptionChips
            options={DECADES}
            isSelected={(id) => id === decade}
            onToggle={(id) => onChange({ decade: id === decade ? "" : id })}
          />
        </FilterGroup>

        {/* En series sería la de cada episodio */}
        {!isTv && (
          <FilterGroup title="Duración">
            <OptionChips
              options={RUNTIMES}
              isSelected={(id) => id === runtime}
              onToggle={(id) => onChange({ runtime: id === runtime ? "" : id })}
            />
          </FilterGroup>
        )}
      </div>

      <div className="flex gap-2 border-t px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] min-[50rem]:px-8">
        <Button variant="ghost" className="h-12 px-4 text-sm" onClick={clearAll}>
          Quitar todo
        </Button>
        <Button className="h-12 flex-1 text-sm" onClick={close}>
          {isUpdating ? <Spinner /> : getResultsLabel(totalResults, isTv)}
        </Button>
      </div>
    </dialog>
  );
}
