"use client";

import { useState, useEffect, useRef } from "react";
import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { chipClass } from "../ui/chip";
import { Input } from "../ui/input";
import { useDebouncedFetch } from "@/hooks/useDebouncedFetch";

export type Person = {
  id: number;
  name: string;
  department: string; // Acting | Directing ...
};

type Props = {
  selected: Person[];
  onChange: (people: Person[]) => void;
};

export function PeopleSearch({ selected, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();
  const { data } = useDebouncedFetch<{ results?: Person[] }>(
    trimmed ? `/api/people/search?q=${encodeURIComponent(trimmed)}` : null
  );
  const results = data?.results ?? [];

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function select(person: Person) {
    if (!selected.find((p) => p.id === person.id)) {
      onChange([...selected, person]);
    }
    setQuery("");
    setOpen(false);
  }

  function remove(id: number) {
    onChange(selected.filter((p) => p.id !== id));
  }

  function deptLabel(dept: string) {
    if (dept === "Acting")    return "Actor/Actriz";
    if (dept === "Directing") return "Director/a";
    return dept;
  }

  return (
    <div className="space-y-2" ref={containerRef}>
      {/* Chips de los seleccionados */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => remove(p.id)}
              aria-label={`Quitar ${p.name}`}
              className={chipClass(true, "lg")}
            >
              {p.name}
              <XIcon size={14} />
            </button>
          ))}
        </div>
      )}

      {/* Input + dropdown */}
      <div className="relative">
        <Input
          placeholder="Buscar director o actor..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
        />

        {open && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-10 mt-1 border bg-popover shadow-xl">
            {results.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => select(person)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="font-medium">{person.name}</span>
                <span className="text-xs text-muted-foreground">
                  {deptLabel(person.department)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
