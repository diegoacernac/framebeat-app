import { useEffect, useRef, useState } from "react";

const SPIN_MS = 900;
const TICK_MS = 70;

// Sorteo con "giro": candidateId va saltando entre los ids y, al parar, avisa
// cuál tocó.
export function useRandomPick(ids: string[], onPick: (id: string) => void) {
  const [candidateId, setCandidateId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  function spin(currentId: string) {
    let candidate = currentId;
    const startedAt = Date.now();

    intervalRef.current = setInterval(() => {
      // Nunca el mismo dos veces seguidas
      const others = ids.filter((id) => id !== candidate);
      candidate = others[Math.floor(Math.random() * others.length)];
      setCandidateId(candidate);

      const isOver = Date.now() - startedAt >= SPIN_MS;
      if (!isOver || candidate === currentId) return;
      clearInterval(intervalRef.current);
      setCandidateId(null);
      onPick(candidate);
    }, TICK_MS);
  }

  return { candidateId, isSpinning: candidateId !== null, spin };
}
