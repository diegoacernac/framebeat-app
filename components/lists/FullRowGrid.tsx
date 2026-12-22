import type { CSSProperties, ReactNode } from "react";
import { getRowSizes } from "@/lib/full-rows";
import { cn } from "@/lib/utils";

const GRID_COLUMNS = 12;

// En web, filas siempre completas; en móvil, una columna
export function FullRowGrid<T extends { id: string }>({
  items,
  maxPerRow,
  className,
  renderItem,
  lastTile,
}: {
  items: T[];
  // 12 columnas: tiene que dividirse exacto entre cada tamaño de fila
  maxPerRow: 1 | 2 | 3 | 4;
  className?: string;
  renderItem: (item: T) => ReactNode;
  // Ocupa un lugar más, al final
  lastTile?: ReactNode;
}) {
  const rowSizes = getRowSizes(items.length + (lastTile ? 1 : 0), maxPerRow);
  const getSpanStyle = (index: number) => ({ "--span": GRID_COLUMNS / rowSizes[index] }) as CSSProperties;

  return (
    <ul className={cn("grid min-[50rem]:grid-cols-12", className)}>
      {items.map((item, index) => (
        <li key={item.id} style={getSpanStyle(index)} className="min-[50rem]:col-span-(--span)">
          {renderItem(item)}
        </li>
      ))}
      {lastTile && (
        <li style={getSpanStyle(items.length)} className="min-[50rem]:col-span-(--span)">
          {lastTile}
        </li>
      )}
    </ul>
  );
}
