import type { CSSProperties } from "react";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { AddTile } from "@/components/lists/AddTile";
import { PosterTile, SHEET_COLUMNS } from "@/components/media/PosterSheet";
import type { Album } from "@/lib/apple-music";
import { cn } from "@/lib/utils";

const MOBILE_COLUMNS = 3;

const getFreeColumns = (count: number, columns: number) => (columns - (count % columns)) % columns;

// La colección en portadas pegadas. El último cuadro ocupa las columnas que
// sobran, así la pared siempre termina pareja.
export function AlbumWall({ albums, addHref }: { albums: Album[]; addHref: `#${string}` }) {
  const freeColumns = getFreeColumns(albums.length, SHEET_COLUMNS);
  const mobileFreeColumns = getFreeColumns(albums.length, MOBILE_COLUMNS);

  return (
    <section className="reveal-on-enter space-y-6 pt-12">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-[var(--gutter)]">
        <h2 className={sectionTitleClass}>Tu colección</h2>
        <p className="text-muted-foreground">
          {albums.length} {albums.length === 1 ? "álbum" : "álbumes"}
        </p>
      </div>
      <ul className="grid grid-cols-3 min-[50rem]:grid-cols-6">
        {albums.map(({ id, name, artist, coverUrl }, index) => (
          <li key={id} className="relative hover:z-10 focus-within:z-10">
            <PosterTile
              href={`/albums/${id}`}
              title={name}
              subtitle={artist}
              imageUrl={coverUrl}
              shape="square"
              index={index}
              animated={false}
            />
          </li>
        ))}
        {(freeColumns > 0 || mobileFreeColumns > 0) && (
          <li
            style={{ "--free": freeColumns, "--mobile-free": mobileFreeColumns } as CSSProperties}
            className={cn(
              mobileFreeColumns > 0 ? "max-[50rem]:col-span-(--mobile-free)" : "max-[50rem]:hidden",
              freeColumns > 0 ? "min-[50rem]:col-span-(--free)" : "min-[50rem]:hidden"
            )}
          >
            <AddTile href={addHref} label="Añadir álbumes" />
          </li>
        )}
      </ul>
    </section>
  );
}
