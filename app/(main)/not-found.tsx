import type { Metadata } from "next";
import { NotFoundScreen } from "@/components/layout/NotFoundScreen";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function MainNotFound() {
  return <NotFoundScreen />;
}
