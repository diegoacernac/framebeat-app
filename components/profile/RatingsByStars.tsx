import type { CSSProperties, ReactNode } from "react";
import { PosterTile } from "@/components/media/PosterSheet";
import { getRowSizes } from "@/lib/full-rows";
import type { ProfileRating } from "@/lib/profile-ratings";
import { cn } from "@/lib/utils";

const MOBILE_ROW = 3;
const MAX_ROW = 8;
// Con muy pocos títulos las filas no se estiran: saldrían gigantes
const MIN_ROW = 6;

export const getStarsAnchor = (stars: number) => `nota-${stars}`;

export const getAverageStars = (ratings: ProfileRating[]) =>
  (ratings.reduce((sum, { stars }) => sum + stars, 0) / ratings.length).toFixed(1);

// De 5 a 1, sin las notas que no se usaron
export function groupByStars(ratings: ProfileRating[]) {
  return [5, 4, 3, 2, 1]
    .map((stars) => ({ stars, items: ratings.filter((rating) => rating.stars === stars) }))
    .filter(({ items }) => items.length > 0);
}

// Todo lo calificado en una sola pared, de mejor a peor. Cada nota abre con su
// propio cuadro, que hace de separador.
export function RatingsByStars({
  ratings,
  shape = "poster",
  hasAnchors = false,
}: {
  ratings: ProfileRating[];
  shape?: "poster" | "square";
  // Destino de las barras de RatingSummary: solo una pared por página
  hasAnchors?: boolean;
}) {
  const tiles: { key: string; id?: string; content: ReactNode }[] = groupByStars(ratings).flatMap(
    ({ stars, items }) => [
      {
        key: `nota-${stars}`,
        id: hasAnchors ? getStarsAnchor(stars) : undefined,
        content: <StarsTile stars={stars} count={items.length} shape={shape} />,
      },
      ...items.map((item, index) => ({
        key: `${item.type}-${item.externalId}`,
        content: (
          <PosterTile
            href={item.href}
            title={item.title}
            subtitle={item.year ? String(item.year) : undefined}
            imageUrl={item.posterUrl}
            shape={shape}
            index={index}
            animated={false}
          />
        ),
      })),
    ]
  );
  const mobileRowSizes = getRowSizes(tiles.length, MOBILE_ROW);
  const rowSizes = getRowSizes(tiles.length, MAX_ROW);

  return (
    <ul className="-mx-[var(--gutter)] flex flex-wrap">
      {tiles.map(({ key, id, content }, index) => (
        <li
          key={key}
          id={id}
          style={
            {
              "--mobile-row": Math.max(mobileRowSizes[index], MOBILE_ROW - 1),
              "--row": Math.max(rowSizes[index], MIN_ROW),
            } as CSSProperties
          }
          // 0.01px menos: al redondear, el último de la fila podría no entrar
          className="w-[calc(100%/var(--mobile-row)-0.01px)] scroll-mt-6 min-[50rem]:w-[calc(100%/var(--row)-0.01px)]"
        >
          {content}
        </li>
      ))}
    </ul>
  );
}

function StarsTile({ stars, count, shape }: { stars: number; count: number; shape: "poster" | "square" }) {
  return (
    <h3
      className={cn(
        "flex flex-col justify-between bg-black/35 p-3 text-primary min-[50rem]:p-4",
        shape === "square" ? "aspect-square" : "aspect-[2/3]"
      )}
    >
      <span className="text-[clamp(3rem,6vw,6rem)] font-extrabold leading-[0.8]" aria-label={`${stars} estrellas`}>
        {stars}
        <span className="text-[0.5em]">★</span>
      </span>
      <span className="text-sm font-medium">
        {count} {count === 1 ? "título" : "títulos"}
      </span>
    </h3>
  );
}
