"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AlbumTrack } from "@/lib/apple-music";

// Reproduce los fragmentos de 30 s de un álbum, uno tras otro. Un solo <audio>
// por página: empezar una canción corta la anterior.
export function usePreviewPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    setPlayingId(null);
  }, []);

  const play = useCallback((tracks: AlbumTrack[], trackId?: string) => {
    const playable = tracks.filter((track) => track.previewUrl);
    const startIndex = trackId ? playable.findIndex((track) => track.id === trackId) : 0;

    const playAt = (index: number) => {
      const track = playable[index];
      if (!track?.previewUrl) {
        setPlayingId(null);
        return;
      }
      const audio = (audioRef.current ??= new Audio());
      audio.src = track.previewUrl;
      audio.onended = () => playAt(index + 1);
      setPlayingId(track.id);
      // El navegador puede negarse a sonar solo (Safari lo hace si pasó tiempo
      // desde el clic): queda en pausa y se inicia tocando una canción
      audio.play().catch(() => setPlayingId((current) => (current === track.id ? null : current)));
    };
    playAt(startIndex);
  }, []);

  useEffect(() => () => audioRef.current?.pause(), []);

  return { playingId, play, stop };
}
