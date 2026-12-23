"use client";

import { ErrorScreen } from "@/components/layout/ErrorScreen";
import { LogoBar } from "@/components/layout/LogoBar";

// Cubre también los fallos del layout principal, que consulta la sesión y la
// base antes de que exista un <Header>
export default function RootError({ retry }: { retry: () => void }) {
  return (
    <>
      <LogoBar />
      <ErrorScreen onRetry={retry} />
    </>
  );
}
