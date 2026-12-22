import Link from "next/link";
import type { ProfileRating } from "@/lib/profile-ratings";
import { getStarsAnchor, groupByStars } from "./RatingsByStars";

function countLabel(count: number, singular: string, plural: string) {
  return count > 0 ? { value: String(count), label: count === 1 ? singular : plural } : null;
}

// Los números del perfil y cuántas de cada nota. Cada barra lleva a sus títulos.
export function RatingSummary({
  screenRatings,
  albumCount,
}: {
  screenRatings: ProfileRating[];
  albumCount: number;
}) {
  const movieCount = screenRatings.filter((rating) => rating.type === "movie").length;
  const average = screenRatings.reduce((sum, { stars }) => sum + stars, 0) / screenRatings.length;
  const figures = [
    { value: `★ ${average.toFixed(1)}`, label: "promedio" },
    countLabel(movieCount, "película", "películas"),
    countLabel(screenRatings.length - movieCount, "temporada", "temporadas"),
    countLabel(albumCount, "álbum", "álbumes"),
  ].filter((figure) => figure !== null);

  const groups = groupByStars(screenRatings);
  const largestGroup = Math.max(...groups.map(({ items }) => items.length));

  return (
    <>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {figures.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-[clamp(2rem,3.4vw,3rem)] font-extrabold leading-none tabular-nums first-of-type:text-primary">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <ul aria-label="Cómo se reparten las notas">
        {groups.map(({ stars, items }) => (
          <li key={stars}>
            <Link
              href={`#${getStarsAnchor(stars)}`}
              aria-label={`${stars} estrellas: ${items.length}`}
              className="group grid grid-cols-[5rem_minmax(0,1fr)_1.5rem] items-center gap-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="text-primary">{"★".repeat(stars)}</span>
              <span className="h-2.5 bg-foreground/10">
                <span
                  className="block h-full bg-primary/80 transition-colors group-hover:bg-primary"
                  style={{ width: `${(items.length / largestGroup) * 100}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">{items.length}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
