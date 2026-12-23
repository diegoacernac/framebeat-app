import type { Metadata } from "next";
import { LogoBar } from "@/components/layout/LogoBar";
import { NotFoundScreen } from "@/components/layout/NotFoundScreen";

export const metadata: Metadata = { title: "Página no encontrada" };

// Direcciones que no corresponden a ninguna ruta
export default function NotFound() {
  return (
    <>
      <LogoBar />
      <NotFoundScreen />
    </>
  );
}
