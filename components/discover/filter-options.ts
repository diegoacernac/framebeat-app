import { MOODS, type DiscoverFilterValues } from "@/lib/discover";
import { PLATFORMS } from "@/lib/platforms";

export const DECADES = [
  { id: "90s", label: "90s" },
  { id: "2000s", label: "2000s" },
  { id: "2010s", label: "2010s" },
  { id: "2020s", label: "2020s" },
];

export const RUNTIMES = [
  { id: "short", label: "Menos de 90 min" },
  { id: "normal", label: "Unas 2 h" },
  { id: "long", label: "Más de 2 h" },
];

// Las situaciones que están a un toque, fuera del panel
export const QUICK_MOOD_IDS = ["reir", "accion", "suspenso", "scifi", "terror", "profunda"];

export const NO_FILTERS: Omit<DiscoverFilterValues, "kind"> = {
  available: true,
  providers: [],
  mood: "",
  acclaimed: false,
  decade: "",
  runtime: "",
  people: [],
};

export function hasOnlyMyPlatforms(providers: number[], myPlatformIds: number[]) {
  return (
    myPlatformIds.length > 0 &&
    providers.length === myPlatformIds.length &&
    myPlatformIds.every((id) => providers.includes(id))
  );
}

export type ActiveFilter = { key: string; label: string; cleared: Partial<DiscoverFilterValues> };

// Lo aplicado que no tiene su propio botón en la tira
export function getExtraFilters(values: DiscoverFilterValues, myPlatformIds: number[]): ActiveFilter[] {
  const { kind, available, providers, mood, acclaimed, decade, runtime, people } = values;
  const isMovie = kind === "movie";
  const extras: ActiveFilter[] = [];

  if (isMovie) {
    for (const person of people) {
      const others = people.filter(({ id }) => id !== person.id);
      extras.push({ key: `person-${person.id}`, label: person.name, cleared: { people: others } });
    }
  }
  if (!hasOnlyMyPlatforms(providers, myPlatformIds)) {
    for (const { id, name } of PLATFORMS.filter((platform) => providers.includes(platform.id))) {
      const others = providers.filter((provider) => provider !== id);
      extras.push({ key: `platform-${id}`, label: name, cleared: { providers: others } });
    }
  }
  const moodLabel = MOODS.find(({ id }) => id === mood)?.label;
  if (moodLabel && !QUICK_MOOD_IDS.includes(mood)) extras.push({ key: "mood", label: moodLabel, cleared: { mood: "" } });

  const decadeLabel = DECADES.find(({ id }) => id === decade)?.label;
  if (decadeLabel) extras.push({ key: "decade", label: decadeLabel, cleared: { decade: "" } });

  const runtimeLabel = RUNTIMES.find(({ id }) => id === runtime)?.label;
  if (isMovie && runtimeLabel) extras.push({ key: "runtime", label: runtimeLabel, cleared: { runtime: "" } });

  if (acclaimed) extras.push({ key: "acclaimed", label: "★ 7.5+", cleared: { acclaimed: false } });
  if (!available) extras.push({ key: "available", label: "Incluye sin dónde ver", cleared: { available: true } });
  return extras;
}
