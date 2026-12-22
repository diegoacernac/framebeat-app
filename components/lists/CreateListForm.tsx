"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDebouncedFetch } from "@/hooks/useDebouncedFetch";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { chipClass } from "../ui/chip";
import { SuggestionStrip, type PreviewGroup } from "./SuggestionStrip";

// Plantillas: un toque y el título queda listo (o casi: "Maratón " espera el
// nombre del director, con el cursor al final)
const TEMPLATES = [
  { label: "Maratón de director", title: "Maratón " },
  { label: "Una saga", title: "Saga " },
  { label: "Noche de terror", title: "Noche de terror" },
  { label: "Clásicos de los 80", title: "Clásicos de los 80" },
  { label: "Comedias románticas", title: "Comedias románticas" },
  { label: "Pendientes en pareja", title: "Pendientes en pareja" },
];

// Crear lista: el nombre ocupa la pantalla como el título de una sala y, abajo,
// la tira se llena en vivo con lo que la app va a sugerir con ese nombre.
export function CreateListForm() {
  const router = useRouter();
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = new URLSearchParams({ title: title.trim(), description: description.trim() });
  const { data, loading: previewLoading } = useDebouncedFetch<{ groups?: PreviewGroup[] }>(
    title.trim() || description.trim() ? `/api/lists/preview?${query}` : null,
    500
  );
  const groups = data?.groups ?? [];

  function applyTemplate(text: string) {
    setTitle(text);
    // Foco al final del título, para seguir escribiendo ("Maratón |")
    requestAnimationFrame(() => {
      const input = titleRef.current;
      input?.focus();
      input?.setSelectionRange(text.length, text.length);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Ponle un nombre a la lista");
      titleRef.current?.focus();
      return;
    }
    setLoading(true);
    setError(null);

    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), description: description.trim() || null }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "No se pudo crear la lista");
      setLoading(false);
      return;
    }

    const list = await res.json();
    router.push(`/lists/${list.id}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      // Cmd/Ctrl + Enter crea la lista desde cualquier campo
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(e);
      }}
      className="flex flex-1 flex-col"
    >
      <div className="flex flex-1 flex-col justify-center gap-8 px-[var(--gutter)] py-10 min-[50rem]:gap-6 min-[50rem]:py-6">
        <div className="space-y-5">
          {/* textarea y no input: un nombre largo pasa a la línea siguiente */}
          <textarea
            ref={titleRef}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value.replace(/\n/g, " "));
              setError(null);
            }}
            onKeyDown={(e) => {
              // Enter en el título pasa a la descripción (no envía)
              if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                (e.currentTarget.form?.elements.namedItem("description") as HTMLElement | null)?.focus();
              }
            }}
            placeholder="Nombre de la lista"
            aria-label="Nombre de la lista"
            maxLength={200}
            rows={1}
            autoFocus
            className="field-sizing-content block w-full resize-none overflow-hidden bg-transparent text-[clamp(2.5rem,min(7vw,13svh),6.5rem)] font-extrabold leading-[1.1] outline-none placeholder:text-foreground/35"
          />
          <textarea
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Agrega una descripción: de qué va, con quién la armas, para cuándo…"
            aria-label="Descripción (opcional)"
            maxLength={1000}
            rows={2}
            // Crece con el texto (sin barra de scroll)
            className="field-sizing-content block min-h-14 w-full max-w-[68ch] resize-none bg-transparent font-sans text-lg text-foreground/75 outline-none placeholder:text-foreground/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-[3vw] gap-y-6">
          <div className="flex items-center gap-2">
            <Button type="submit" size="lg" className="h-11 px-5 text-base" disabled={loading}>
              {loading ? (
                <>
                  <Spinner /> Creando...
                </>
              ) : (
                "Crear lista"
              )}
            </Button>
            <Button type="button" variant="ghost" size="lg" className="h-11" asChild>
              <Link href="/lists">Cancelar</Link>
            </Button>
          </div>
          <div role="group" aria-label="Ideas para empezar" className="flex flex-wrap gap-2">
            {TEMPLATES.map((t) => (
              <button key={t.label} type="button" onClick={() => applyTemplate(t.title)} className={chipClass(false)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive animate-in fade-in duration-200">
            {error}
          </p>
        )}
      </div>

      <SuggestionStrip
        groups={groups}
        isLoading={previewLoading}
        hasText={title.trim() !== "" || description.trim() !== ""}
      />
    </form>
  );
}
