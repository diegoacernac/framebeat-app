"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRestorableState } from "@/hooks/useRestorableState";

type HideSeen = { hideSeen: boolean; setHideSeen: (hideSeen: boolean) => void };

const HideSeenContext = createContext<HideSeen | null>(null);

// "Ocultar las que ya vi" se marca en el panel de filtros y la aplica la lista
// de resultados, que el servidor pinta aparte
export function HideSeenProvider({ children }: { children: ReactNode }) {
  const { value: hideSeen, setValue: setHideSeen } = useRestorableState("hide-seen", false);
  return <HideSeenContext value={{ hideSeen, setHideSeen }}>{children}</HideSeenContext>;
}

export function useHideSeen() {
  const context = useContext(HideSeenContext);
  if (!context) throw new Error("useHideSeen necesita un HideSeenProvider");
  return context;
}
