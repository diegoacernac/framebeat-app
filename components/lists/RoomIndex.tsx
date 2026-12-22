"use client";

import { useEffect, useState } from "react";
import { useRoomReveal } from "@/hooks/useRoomReveal";
import { cn } from "@/lib/utils";

// Índice al costado, solo en web: en qué lista estás y saltar a otra sin
// recorrer las del medio
export function RoomIndex({ rooms }: { rooms: { id: string; title: string }[] }) {
  const [activeId, setActiveId] = useState(rooms[0].id);
  useRoomReveal(rooms);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { threshold: 0.6 }
    );
    for (const { id } of rooms) {
      const room = document.getElementById(id);
      if (room) observer.observe(room);
    }
    return () => observer.disconnect();
  }, [rooms]);

  return (
    <nav aria-label="Tus listas" className="fixed right-3 top-1/2 z-20 hidden -translate-y-1/2 min-[50rem]:block">
      <ul>
        {rooms.map(({ id, title }) => (
          <li key={id}>
            <button
              type="button"
              aria-label={title}
              aria-current={id === activeId}
              onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
              className="group flex h-8 w-full items-center justify-end gap-2 text-white"
            >
              <span className="bg-black/75 px-2 py-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {title}
              </span>
              <span
                className={cn(
                  "w-1.5 rounded-full bg-white shadow-md shadow-black/50 transition-all duration-300",
                  id === activeId ? "h-6" : "h-1.5 opacity-60 group-hover:opacity-100"
                )}
              />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
