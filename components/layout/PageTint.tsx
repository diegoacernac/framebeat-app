import type { PosterTint } from "@/lib/poster-tint";

// Tiñe toda la app (header incluido) con el color de un póster mientras la
// página esté abierta. Es un <style> y no un contexto para que el color venga
// ya en el HTML del servidor, sin destello.
export function PageTint({ tint }: { tint: PosterTint | null }) {
  if (!tint) return null;
  return <style>{`.dark{--tint-hue:${tint.hue};--light-hue:${tint.hue};--tint-chroma:${tint.chroma}}`}</style>;
}
