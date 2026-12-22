import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ListScene } from "@/lib/list-scenes";
import { MemberRatings, type MemberRating } from "./MemberRatings";

// Un título del mural de una lista: su escena, y encima el nombre, las notas y
// las acciones (children)
export function ListItemTile({
  item,
  ratings,
  children,
}: {
  item: ListScene;
  ratings: MemberRating[];
  children: ReactNode;
}) {
  return (
    <div className="group @container relative h-full overflow-hidden bg-black text-white transition-opacity max-[50rem]:aspect-[2/1] has-[[aria-busy=true]]:pointer-events-none has-[[aria-busy=true]]:opacity-40">
      <Link
        href={item.href}
        aria-label={item.title}
        className="absolute inset-0 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white"
      >
        {item.imageUrl && (
          <Image
            src={item.imageUrl}
            alt=""
            fill
            sizes="(min-width: 50rem) 50vw, 100vw"
            className="object-cover object-[50%_25%] transition-[scale] duration-500 group-hover:scale-105"
          />
        )}
      </Link>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4 pt-16 @xs:flex-row @xs:items-end @xs:justify-between">
        <div className="min-w-0 space-y-1">
          <h3 className="line-clamp-3 text-lg font-bold leading-tight">{item.title}</h3>
          {item.year && <p className="text-xs text-white/75">{item.year}</p>}
          <MemberRatings ratings={ratings} />
        </div>
        <div className="pointer-events-auto shrink-0">{children}</div>
      </div>
    </div>
  );
}
