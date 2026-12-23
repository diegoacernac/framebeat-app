import type { ReactNode } from "react";
import Link from "next/link";
import { CatalogImage } from "@/components/ui/catalog-image";
import { cn } from "@/lib/utils";

type Shape = "poster" | "square";

const shapeClass: Record<Shape, string> = { poster: "aspect-[2/3]", square: "aspect-square" };

// 3 columnas en móvil y 6 en web: un múltiplo de 6 llena siempre la última fila
export const SHEET_COLUMNS = 6;
export const SHEET_SIZE = SHEET_COLUMNS * 3;

const badgeClass = "absolute left-1.5 bg-black/75 px-1.5 py-0.5 text-[10px] font-medium";

// Pósters pegados y de borde a borde, como una hoja de contactos. El margen
// negativo la saca del ancho del <main>, que debe estar dentro de un
// contenedor con overflow-x-clip (100vw incluye la barra de scroll).
export function PosterSheet({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-[var(--gutter)] grid grid-cols-3 min-[50rem]:grid-cols-6">{children}</div>
  );
}

// Un póster de la hoja: sin texto debajo. El título y los datos salen encima al
// pasar el mouse o llegar con el teclado.
export function PosterTile({
  href,
  title,
  subtitle,
  imageUrl,
  shape = "poster",
  rating,
  overview,
  seen = false,
  rentOrBuyOnly = false,
  // En táctil no hay hover, y muchas portadas de álbum no dicen qué son
  isLabeledOnTouch = shape === "square",
  index,
  animated,
}: {
  href: string;
  title: string;
  subtitle?: string;
  imageUrl: string | null;
  shape?: Shape;
  rating?: number;
  overview?: string;
  // Marca "✓ Vista" y atenúa el póster
  seen?: boolean;
  // Solo se puede alquilar o comprar: no está en ninguna suscripción
  rentOrBuyOnly?: boolean;
  isLabeledOnTouch?: boolean;
  index: number;
  // false: sin animación de entrada (ya se vio)
  animated: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative block overflow-hidden bg-muted transition-[scale,box-shadow] duration-200",
        "hover:z-10 hover:scale-[1.08] hover:shadow-2xl",
        "focus-visible:z-10 focus-visible:scale-[1.08] focus-visible:outline-3 focus-visible:outline-ring",
        shapeClass[shape],
        animated && "animate-in fade-in fill-mode-both duration-300"
      )}
      style={animated ? { animationDelay: `${index * 30}ms` } : undefined}
    >
      {imageUrl ? (
        <CatalogImage
          src={imageUrl}
          alt={title}
          fill
          sizes="(min-width: 50rem) 17vw, 34vw"
          className={cn(
            "object-cover transition-opacity duration-200",
            seen && "opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100"
          )}
        />
      ) : (
        <span className="flex h-full items-center justify-center p-3 text-center text-sm">{title}</span>
      )}
      {seen && <span className={cn(badgeClass, "top-1.5 text-primary")}>✓ Vista</span>}
      {rentOrBuyOnly && <span className={cn(badgeClass, "bottom-1.5 text-white")}>Alquiler o compra</span>}
      <span
        className={cn(
          "absolute inset-0 flex flex-col justify-end gap-1 bg-gradient-to-t from-black via-black/70 to-transparent p-3 text-white",
          "opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100",
          isLabeledOnTouch && "pointer-coarse:via-transparent pointer-coarse:p-2 pointer-coarse:opacity-100"
        )}
      >
        <span className="line-clamp-2 text-sm font-semibold leading-snug">{title}</span>
        <span className="flex items-center gap-2 text-xs text-white/75">
          <span className="truncate">{subtitle}</span>
          {rating !== undefined && rating > 0 && <span className="shrink-0">★ {rating.toFixed(1)}</span>}
        </span>
        {overview && (
          <span className="line-clamp-4 font-sans text-xs leading-snug text-white/75 pointer-coarse:hidden">{overview}</span>
        )}
      </span>
    </Link>
  );
}

// Huecos de carga sueltos, para completar una hoja que ya tiene pósters
export function PosterTileSkeletons({ count, shape = "poster" }: { count: number; shape?: Shape }) {
  return Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={cn("animate-pulse bg-muted", shapeClass[shape])}
      style={{ animationDelay: `${i * 50}ms` }}
    />
  ));
}

export function PosterSheetSkeleton({ shape }: { shape?: Shape }) {
  return (
    <PosterSheet>
      <PosterTileSkeletons count={SHEET_SIZE} shape={shape} />
    </PosterSheet>
  );
}
