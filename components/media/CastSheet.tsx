import type { CSSProperties } from "react";
import Link from "next/link";
import { FullSection, sectionTitleClass } from "@/components/layout/FullSection";
import { CatalogImage } from "@/components/ui/catalog-image";
import { getPersonDiscoverHref } from "@/lib/discover";
import { getProfileUrl, type CastMember } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

// Desde cuántas personas conviene partir el reparto en dos filas
const TWO_ROWS_FROM = 8;

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("");
}

// Reparto como hoja de contactos: retratos pegados, de borde a borde, que
// llenan la pantalla. Tocar a alguien lleva a "¿Qué vemos?" con sus películas.
export function CastSheet({ cast }: { cast: CastMember[] }) {
  if (cast.length === 0) return null;

  const isTwoRows = cast.length >= TWO_ROWS_FROM;
  // Con dos filas, un número par: ninguna queda a medias
  const people = isTwoRows ? cast.slice(0, cast.length - (cast.length % 2)) : cast;
  const columns = isTwoRows ? people.length / 2 : people.length;

  return (
    <FullSection className="gap-6 overflow-x-clip pt-8">
      <h2 className={cn(sectionTitleClass, "px-[var(--gutter)]")}>Reparto</h2>
      <ul
        className="grid flex-1 grid-cols-3 min-[50rem]:grid-cols-[repeat(var(--columns),minmax(0,1fr))] min-[50rem]:auto-rows-fr"
        style={{ "--columns": columns } as CSSProperties}
      >
        {people.map((actor) => {
          const photo = getProfileUrl(actor.profile_path, "original");
          return (
            <li key={actor.id} className="relative aspect-[2/3] min-[50rem]:aspect-auto min-[50rem]:min-h-72">
              <Link
                href={getPersonDiscoverHref(actor.id, actor.name, "Acting")}
                title={`Ver películas de ${actor.name}`}
                className="group absolute inset-0 overflow-hidden bg-muted hover:z-10 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-ring"
              >
                {photo ? (
                  <CatalogImage
                    src={photo}
                    alt=""
                    fill
                    sizes="(min-width: 50rem) 25vw, 34vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-4xl font-bold text-muted-foreground">
                    {getInitials(actor.name)}
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-2.5 pt-14 text-white min-[50rem]:p-4 min-[50rem]:pt-20">
                  <span className="block text-sm font-bold leading-tight min-[50rem]:text-lg">{actor.name}</span>
                  {actor.character && (
                    <span className="mt-0.5 line-clamp-1 text-xs text-white/75 min-[50rem]:text-sm">{actor.character}</span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </FullSection>
  );
}
