import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BlankScreen } from "./BlankScreen";

export function NotFoundScreen() {
  return (
    <BlankScreen
      title="Aquí no hay función"
      description="Esta página no existe, o es de una lista o un perfil al que no tienes acceso."
      actions={
        <>
          <Button asChild size="lg">
            <Link href="/">Ir al inicio</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/discover">¿Qué vemos?</Link>
          </Button>
        </>
      }
    />
  );
}
