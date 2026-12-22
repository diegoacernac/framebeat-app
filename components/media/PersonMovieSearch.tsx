"use client";

import { useRef, useState } from "react";
import { PeopleSearch, type Person } from "@/components/discover/PeopleSearch";
import { MediaCard } from "./MediaCard";
import { MediaCardSkeleton } from "./MediaCardSkeleton";
import { getPosterUrl } from "@/lib/tmdb";
import { useRestorableState } from "@/hooks/useRestorableState";

type Movie = {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  vote_average?: number;
  overview?: string;
};

type Filmography = {
  person: Person;
  movies: Movie[];
  // Rol con el que se armó la filmografía (lo decide la API si no lo sabemos)
  department: string | null;
};

export function PersonMovieSearch() {
  const {
    value: filmography,
    setValue: setFilmography,
    isRestored,
  } = useRestorableState<Filmography | null>("filmography", null);
  const [person, setPerson] = useState<Person | null>(filmography?.person ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  // Cancela la petición anterior si se elige otra persona antes de que responda
  const abortRef = useRef<AbortController | null>(null);

  async function handleChange(people: Person[]) {
    abortRef.current?.abort();
    setFilmography(null);

    if (people.length === 0) {
      setPerson(null);
      setLoading(false);
      setError(false);
      return;
    }

    const selected = people[people.length - 1];
    const controller = new AbortController();
    abortRef.current = controller;
    setPerson(selected);
    setLoading(true);
    setError(false);

    try {
      const res = await fetch(
        `/api/people/${selected.id}/movies?department=${encodeURIComponent(selected.department ?? "")}`,
        {
          signal: controller.signal,
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setFilmography({
        person: selected,
        movies: data.movies ?? [],
        department: data.department ?? null,
      });
    } catch {
      if (controller.signal.aborted) return;
      setError(true);
    }
    setLoading(false);
  }

  const movies = filmography?.movies ?? [];

  return (
    <div className="space-y-6">
      <PeopleSearch
        selected={person ? [person] : []}
        onChange={handleChange}
      />

      {person && !loading && error && (
        <p className="text-sm text-destructive">
          No se pudo cargar la filmografía. Intenta de nuevo.
        </p>
      )}

      {person && !loading && !error && (
        <p className="text-xs text-muted-foreground">
          {filmography?.department === "Directing" ? "Dirigidas por " : "Con "}
          <span className="font-medium text-foreground">{person.name}</span>
          {" · "}
          {movies.length} {movies.length === 1 ? "película" : "películas"}
        </p>
      )}

      {(loading || movies.length > 0) && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
          {loading ? (
            <MediaCardSkeleton count={10} />
          ) : (
            movies.map((movie, i) => (
              <MediaCard
                key={movie.id}
                index={i}
                animated={!isRestored}
                href={`/movies/${movie.id}`}
                title={movie.title}
                subtitle={movie.release_date?.slice(0, 4)}
                posterUrl={getPosterUrl(movie.poster_path, "w342")}
                rating={movie.vote_average}
                overview={movie.overview ?? ""}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
