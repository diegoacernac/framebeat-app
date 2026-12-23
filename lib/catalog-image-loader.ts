import type { ImageLoaderProps } from "next/image";
import { resizeTmdbImage } from "@/lib/tmdb";

// Anchos que TMDB ya tiene hechos (los mismos de images en next.config.ts);
// por encima solo queda la original. El de 1920 no está en su lista oficial: si
// dejara de existir, CatalogImage pide la original.
const TMDB_WIDTHS = [92, 185, 342, 500, 780, 1280, 1920] as const;
const MAX_COVER_SIZE = 1200;

// Pide la imagen a TMDB o a Apple en el tamaño que hace falta. El optimizador
// de Vercel la fabrica la primera vez que alguien la ve, y eso tarda segundos.
export function catalogImageLoader({ src, width }: ImageLoaderProps) {
  const tmdbWidth = TMDB_WIDTHS.find((available) => available >= width);
  const coverSize = Math.min(width, MAX_COVER_SIZE);
  return resizeTmdbImage(src, tmdbWidth ? `w${tmdbWidth}` : "original").replace(
    /\/\d+x\d+bb\.\w+$/,
    `/${coverSize}x${coverSize}bb.webp`
  );
}
