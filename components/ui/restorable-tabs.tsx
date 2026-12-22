"use client";

import { Tabs } from "@/components/ui/tabs";
import { useRestorableState } from "@/hooks/useRestorableState";

// Tabs que recuerdan la pestaña activa al volver con "atrás"
export function RestorableTabs({
  defaultValue,
  children,
}: {
  defaultValue: string;
  children: React.ReactNode;
}) {
  const { value, setValue } = useRestorableState("tab", defaultValue);
  return (
    <Tabs value={value} onValueChange={setValue}>
      {children}
    </Tabs>
  );
}
