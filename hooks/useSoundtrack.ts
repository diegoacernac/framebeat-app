"use client";

import { useEffect, useRef, useState } from "react";
import type { AlbumDetail } from "@/lib/apple-music";
import { usePreviewPlayer } from "./usePreviewPlayer";

export type SoundtrackSource = { kind: "movie" | "tv" | "album"; id: number | string };

type SoundtrackStatus = "idle" | "loading" | "ready" | "missing" | "error";

// Busca la banda sonora de un título, o las canciones de un álbum, recién al pulsar "Escuchar": Apple limita las consultas
// por minuto y así la ficha no carga más lento.
export function useSoundtrack() {
  const [status, setStatus] = useState<SoundtrackStatus>("idle");
  const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const player = usePreviewPlayer();

  function close() {
    requestRef.current?.abort();
    player.stop();
    setStatus("idle");
  }

  async function open({ kind, id }: SoundtrackSource) {
    close();
    const request = new AbortController();
    requestRef.current = request;
    setAlbum(null);
    setStatus("loading");

    try {
      const res = await fetch(`/api/soundtrack/${kind}/${id}`, { signal: request.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const found: AlbumDetail | null = (await res.json()).album;
      // Abortar no detiene un json() ya leído: sin esto sonaría la anterior
      if (request.signal.aborted) return;
      setAlbum(found);
      setStatus(found ? "ready" : "missing");
      if (found) player.play(found.tracks);
    } catch {
      if (!request.signal.aborted) setStatus("error");
    }
  }

  useEffect(() => () => requestRef.current?.abort(), []);

  return { status, album, isOpen: status !== "idle", open, close, player };
}
