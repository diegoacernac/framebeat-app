"use client";

import type { ReactNode } from "react";
import { useRestorableState } from "@/hooks/useRestorableState";
import { useSoundtrack, type SoundtrackSource } from "@/hooks/useSoundtrack";
import { Filmstrip, type FilmstripFrame } from "./Filmstrip";
import { ModeSwitch } from "./ModeSwitch";
import { Projection } from "./Projection";
import { SoundtrackPanel } from "./SoundtrackPanel";
import { Stage } from "./Stage";

// Con menos, la tira queda casi vacía
const MIN_SCENES = 4;

// Cabecera de las fichas de película y serie. "Ver" muestra la imagen y los
// datos; "Escuchar" convierte la imagen en vinilo y los datos en canciones.
// La tira de abajo cambia de escena o, con los discos, de canción.
export function DetailHero({
  title,
  backdropUrl,
  sceneUrls,
  posterUrl,
  soundtrackSource,
  head,
  children,
}: {
  title: string;
  backdropUrl: string | null;
  sceneUrls: string[];
  posterUrl: string | null;
  soundtrackSource: SoundtrackSource;
  // Título, tagline, año/duración/nota, director
  head: ReactNode;
  // Géneros, sinopsis y acciones
  children: ReactNode;
}) {
  const soundtrack = useSoundtrack();
  const { album, player, isOpen: isListening } = soundtrack;
  const { value: sceneUrl, setValue: setSceneUrl } = useRestorableState("scene", backdropUrl);

  // La imagen principal siempre abre la tira
  const scenes = backdropUrl ? [backdropUrl, ...sceneUrls.filter((url) => url !== backdropUrl)] : sceneUrls;
  const playableTracks = album?.tracks.filter((track) => track.previewUrl) ?? [];

  const sceneFrames: FilmstripFrame[] = scenes.map((url, i) => ({
    key: url,
    imageUrl: url,
    label: `Escena ${i + 1}`,
    isActive: url === sceneUrl,
    onSelect: () => setSceneUrl(url),
  }));

  // Mientras se busca el álbum (o si no existe) los discos aún no tienen canción
  const recordFrames: FilmstripFrame[] = album
    ? playableTracks.slice(0, scenes.length).map((track, i) => ({
        key: scenes[i],
        imageUrl: scenes[i],
        label: track.name,
        isActive: track.id === player.playingId,
        trackNumber: track.number,
        onSelect: () => {
          if (track.id === player.playingId) {
            player.stop();
            return;
          }
          setSceneUrl(scenes[i]);
          player.play(album.tracks, track.id);
        },
      }))
    : sceneFrames.map((frame) => ({ ...frame, isDisabled: true }));

  return (
    <Stage
      head={head}
      body={
        <>
          <ModeSwitch
            isListening={isListening}
            onWatch={soundtrack.close}
            onListen={() => soundtrack.open(soundtrackSource)}
          />
          {isListening ? <SoundtrackPanel title={title} soundtrack={soundtrack} /> : children}
        </>
      }
      projection={
        <Projection
          title={title}
          frameUrl={sceneUrl ?? posterUrl}
          sleeveUrl={album?.coverUrl ?? posterUrl}
          isRecord={isListening}
          isSpinning={player.playingId !== null}
        />
      }
      strip={
        scenes.length >= MIN_SCENES && (
          <Filmstrip
            label={isListening ? "Canciones" : "Escenas"}
            frames={isListening ? recordFrames : sceneFrames}
            isRecords={isListening}
          />
        )
      }
    />
  );
}
