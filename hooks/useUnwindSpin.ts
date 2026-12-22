"use client";

import { useEffect, type RefObject } from "react";

const UNWIND_MS = 750;

// Al dejar de ser disco, endereza la imagen por el camino más corto desde el
// ángulo en que quedó. CSS no puede hacerlo solo: una animación pausada conserva
// su ángulo, y quitarla lo corrige de golpe.
export function useUnwindSpin(ref: RefObject<HTMLElement | null>, isRecord: boolean) {
  useEffect(() => {
    if (isRecord) return;
    const spin = ref.current?.getAnimations().find((animation) => animation instanceof CSSAnimation);
    const duration = Number(spin?.effect?.getComputedTiming().duration);
    const elapsed = Number(spin?.currentTime);
    if (!spin || !duration || !elapsed) return;

    const angle = ((elapsed % duration) / duration) * 360;
    spin.currentTime = 0;
    ref.current?.animate(
      { rotate: [`${angle}deg`, angle > 180 ? "360deg" : "0deg"] },
      { duration: UNWIND_MS, easing: "cubic-bezier(0.7, 0, 0.2, 1)" }
    );
  }, [ref, isRecord]);
}
