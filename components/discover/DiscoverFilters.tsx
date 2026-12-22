"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CaretDownIcon, FilmSlateIcon, FunnelSimpleIcon, TelevisionSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "../../lib/utils";
import { Spinner } from "../ui/spinner";
import { PeopleSearch, type Person } from "./PeopleSearch";
import { MOODS, type DiscoverKind } from "@/lib/discover";
import { PLATFORMS } from "@/lib/platforms";
import { useRestorableState } from "@/hooks/useRestorableState";
import { SectionLabel } from "@/components/ui/section-label";
import { chipClass } from "@/components/ui/chip";
import { segmentedGroupClass, segmentedItemClass } from "@/components/ui/segmented";

const DECADES = [
  { id: "90s",   label: "90s" },
  { id: "2000s", label: "2000s" },
  { id: "2010s", label: "2010s" },
  { id: "2020s", label: "2020s" },
];

const RUNTIMES = [
  { id: "short",  label: "Cortita  <90min" },
  { id: "normal", label: "Normal  ~2h" },
  { id: "long",   label: "Larga  +2h" },
];

const KINDS: { id: DiscoverKind; label: string; icon: typeof FilmSlateIcon }[] = [
  { id: "movie", label: "Películas", icon: FilmSlateIcon },
  { id: "tv",    label: "Series",    icon: TelevisionSimpleIcon },
];

type FilterPanelProps = {
  initialKind: DiscoverKind;
  initialAvailable: boolean;
  initialProviders: number[];
  initialMood: string;
  initialAcclaimed: boolean;
  initialDecade: string;
  initialRuntime: string;
  initialPeople: Person[];
  // Las que marcó en su perfil; vacío si no marcó ninguna o no hay sesión
  myPlatformIds: number[];
  // Si la página ya llega con resultados, los filtros arrancan plegados
  // para que lo primero que se vea sean las películas
  initialCollapsed: boolean;
  // Avisa qué filtros se mandaron a la URL
  onApply: (query: string) => void;
};

type Props = Omit<FilterPanelProps, "onApply"> & {
  // Filtros de la URL actual, como query string
  urlQuery: string;
};

// Cuánto esperar tras el último clic antes de buscar: permite marcar
// varios filtros seguidos sin disparar una búsqueda por cada uno
const APPLY_DELAY_MS = 350;

// Si la URL cambia por fuera (clic en "Inicio", atrás), el panel arranca de
// nuevo con los filtros de la URL; si no, seguiría mostrando los anteriores.
export function DiscoverFilters({ urlQuery, ...initialFilters }: Props) {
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

  return <FilterPanel key={resetCount} {...initialFilters} onApply={setAppliedQuery} />;
}

function FilterPanel({
  initialKind,
  initialAvailable,
  initialProviders,
  initialMood,
  initialAcclaimed,
  initialDecade,
  initialRuntime,
  initialPeople,
  myPlatformIds,
  initialCollapsed,
  onApply,
}: FilterPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [kind, setKind] = useState<DiscoverKind>(initialKind);
  const [available, setAvailable] = useState(initialAvailable);
  const [providers, setProviders] = useState<Set<number>>(new Set(initialProviders));
  const [acclaimed, setAcclaimed] = useState(initialAcclaimed);
  const [decade, setDecade] = useState(initialDecade);
  const [runtime, setRuntime] = useState(initialRuntime);
  const [mood, setMood] = useState(initialMood);
  const [people, setPeople] = useState<Person[]>(initialPeople);
  const { value: open, setValue: setOpen } = useRestorableState("filters-open", !initialCollapsed);

  // isPending dura hasta que el servidor trae los resultados nuevos
  const [isPending, startTransition] = useTransition();

  const isTv = kind === "tv";

  function changeKind(next: DiscoverKind) {
    setKind(next);
    // Si la situación elegida no existe para series (Terror, Romántica), se quita
    if (next === "tv" && !MOODS.find((m) => m.id === mood)?.tv) setMood("");
  }

  function toggleProvider(id: number) {
    setProviders((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const hasMyPlatforms = myPlatformIds.length > 0;
  const isOnlyMine =
    hasMyPlatforms && providers.size === myPlatformIds.length && myPlatformIds.every((id) => providers.has(id));

  function buildParams() {
    const p = new URLSearchParams();
    if (isTv)       p.set("type", "tv");
    if (!available) p.set("avail", "0");
    if (providers.size > 0) p.set("providers", [...providers].join(","));
    if (mood)      p.set("mood", mood);
    if (acclaimed) p.set("acclaimed", "1");
    if (decade)    p.set("decade", decade);
    // Duración y personas solo aplican a películas
    if (!isTv && runtime) p.set("runtime", runtime);
    if (!isTv && people.length > 0) {
      // Guardamos "id:nombre" para poder reconstruir los chips al recargar
      p.set("people", people.map((p) => `${p.id}:${p.name}:${p.department}`).join(","));
    }

    return p;
  }

  // Los filtros se aplican solos: cada cambio (con un pequeño debounce)
  // actualiza la URL. replace en vez de push para no llenar el historial
  // con un paso por cada clic. "Mezclar" vive ahora en DiscoverResults.
  const query = buildParams().toString();
  const appliedQuery = useRef(query);

  useEffect(() => {
    if (query === appliedQuery.current) return;
    const timer = setTimeout(() => {
      appliedQuery.current = query;
      onApply(query);
      startTransition(() => {
        router.replace(`${pathname}?${query}`, { scroll: false });
      });
    }, APPLY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, router, pathname, onApply]);

  // Resumen para la barra plegada: "Christopher Nolan · Netflix · 2010s"
  const summary = [
    ...(!isTv ? people.map((p) => p.name) : []),
    // Con "Solo en mis plataformas" ya lo dice ese botón
    ...(isOnlyMine ? [] : PLATFORMS.filter((p) => providers.has(p.id)).map((p) => p.name)),
    MOODS.find((m) => m.id === mood)?.label,
    DECADES.find((d) => d.id === decade)?.label,
    !isTv ? RUNTIMES.find((r) => r.id === runtime)?.label.replace(/\s+/g, " ") : undefined,
    acclaimed ? "★ 7.5+" : undefined,
  ].filter((label): label is string => Boolean(label));

  // Clase helper para no repetir la lógica de active/inactive en cada botón
  const pillClass = (active: boolean) => chipClass(active);

  return (
    // data-pending: DiscoverResults lo detecta con CSS para atenuar los resultados viejos
    <div className="space-y-6" data-pending={isPending || undefined}>
      {/* Películas / Series + abrir/plegar filtros */}
      <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className={segmentedGroupClass} role="group" aria-label="Tipo">
          {KINDS.map((k) => {
            const KindIcon = k.icon;
            const active = kind === k.id;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => changeKind(k.id)}
                aria-pressed={active}
                className={segmentedItemClass(active)}
              >
                <KindIcon size={16} weight={active ? "fill" : "regular"} />
                {k.label}
              </button>
            );
          })}
        </div>

        {isPending && <Spinner className="text-muted-foreground" />}


        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="discover-filters"
          aria-label="Filtros"
          className="ml-auto flex items-center gap-1.5 border border-foreground/25 px-3 py-1.5 text-sm text-foreground/80 transition-colors hover:border-foreground/70 hover:text-foreground"
        >
          <FunnelSimpleIcon size={16} className="sm:hidden" />
          <span className="hidden sm:inline">Filtros</span>
          {summary.length > 0 && (
            <span className="bg-primary px-1.5 text-xs font-medium tabular-nums text-primary-foreground">
              {summary.length}
            </span>
          )}
          <CaretDownIcon size={14} className={cn("transition-transform", open && "rotate-180")} />
        </button>
      </div>

      {hasMyPlatforms && (
        <button
          type="button"
          onClick={() => setProviders(new Set(isOnlyMine ? [] : myPlatformIds))}
          aria-pressed={isOnlyMine}
          className={pillClass(isOnlyMine)}
        >
          {isOnlyMine ? "✓ " : ""}Solo en mis plataformas
        </button>
      )}

      {/* Plegado: una línea con lo que está aplicado (clic para editar) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="block text-left text-sm text-muted-foreground transition-colors hover:text-foreground animate-in fade-in duration-200"
        >
          {summary.length > 0 ? (
            <>
              {summary.join(" · ")}
              {!available && " · Incluye sin dónde ver"}
            </>
          ) : (
            // Sin filtros: invita a afinar la búsqueda
            <>Afina por plataforma, situación, época o director →</>
          )}
        </button>
      )}
      </div>

      {open && (
      <div id="discover-filters" className="space-y-6 border bg-card p-4 animate-in fade-in slide-in-from-top-1 duration-200 sm:p-6">
      {/* Solo lo que se puede ver en Perú */}
      <div>
        <button
          type="button"
          onClick={() => setAvailable((a) => !a)}
          aria-pressed={available}
          className={pillClass(available)}
        >
          {available ? "✓ " : ""}Solo con dónde ver en Perú
        </button>
      </div>

      {/* Plataformas */}
      <div className="space-y-2">
        <SectionLabel as="p">Plataforma</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button key={p.id} type="button" onClick={() => toggleProvider(p.id)} className={pillClass(providers.has(p.id))}>
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Situación */}
      <div className="space-y-2">
        <SectionLabel as="p">Situación</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => {
            // TMDB no tiene géneros de Terror ni Romance para series
            const unavailable = isTv && !m.tv;
            return (
              <button
                key={m.id}
                type="button"
                disabled={unavailable}
                title={unavailable ? "No disponible para series" : undefined}
                onClick={() => setMood((prev) => prev === m.id ? "" : m.id)}
                className={pillClass(mood === m.id)}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Época */}
      <div className="space-y-2">
        <SectionLabel as="p">Época</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {DECADES.map((d) => (
            <button key={d.id} type="button" onClick={() => setDecade((prev) => prev === d.id ? "" : d.id)} className={pillClass(decade === d.id)}>
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Duración: solo películas (en series sería por episodio) */}
      {!isTv && (
        <div className="space-y-2 animate-in fade-in duration-200">
          <SectionLabel as="p">Duración</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {RUNTIMES.map((r) => (
              <button key={r.id} type="button" onClick={() => setRuntime((prev) => prev === r.id ? "" : r.id)} className={pillClass(runtime === r.id)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Solo aclamadas */}
      <div>
        <button type="button" onClick={() => setAcclaimed((prev) => !prev)} className={pillClass(acclaimed)}>
          ★ Solo aclamadas (7.5+)
        </button>
      </div>

      {/* Director / Actor: solo películas (TMDB no filtra series por persona) */}
      {!isTv && (
        <div className="space-y-2 animate-in fade-in duration-200">
          <SectionLabel as="p">
            Director o actor
          </SectionLabel>
          <PeopleSearch selected={people} onChange={setPeople} />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        Ocultar filtros
      </button>
      </div>
      )}
    </div>
  );
}
