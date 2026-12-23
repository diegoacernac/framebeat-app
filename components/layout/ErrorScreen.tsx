"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BlankScreen } from "./BlankScreen";

export function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <BlankScreen
      title="Se cortó la película"
      description="Algo falló al cargar esta página. Suele ser pasajero: prueba de nuevo en un momento."
      actions={
        <>
          <Button size="lg" onClick={onRetry}>
            Reintentar
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Ir al inicio</Link>
          </Button>
        </>
      }
    />
  );
}
