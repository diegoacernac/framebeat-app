"use client";

import { useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MediaType } from "@/lib/media";
import type { PosterTint } from "@/lib/poster-tint";
import styles from "./shelf.module.css";

export type ShelfItem = {
  id: string;
  title: string;
  href: string;
  type: MediaType;
  posterUrl: string | null;
  seen: boolean;
  tint: PosterTint | null;
};

const NEUTRAL_TINT: PosterTint = { hue: 60, chroma: 0.03 };
const LONG_TITLE = 18;
const VERY_LONG_TITLE = 30;

// Alto y grosor varían como en un estante de verdad, pero salen del título:
// así cada cinta es siempre igual
function getTapeStyle({ title, tint }: ShelfItem) {
  const { hue, chroma } = tint ?? NEUTRAL_TINT;
  const seed = [...title].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return {
    "--hue": hue,
    "--chroma": chroma,
    "--height": `${88 + (seed % 4) * 4}%`,
    "--thickness": `${46 + (seed % 3) * 8}px`,
  } as CSSProperties;
}

function getTitleSize(title: string) {
  if (title.length > VERY_LONG_TITLE) return styles.tiny;
  return title.length > LONG_TITLE ? styles.small : undefined;
}

// Una lista como estante de videoclub. Pasar el mouse saca la cinta y muestra
// su carátula; el clic abre la ficha. En táctil no hay hover: el primer toque
// saca la cinta y el segundo la abre.
export function Shelf({ items }: { items: ShelfItem[] }) {
  const [pulledId, setPulledId] = useState(items[Math.floor(items.length / 3)]?.id);

  function pullOnHover(event: PointerEvent, id: string) {
    if (event.pointerType === "mouse") setPulledId(id);
  }

  function pullBeforeOpening(event: MouseEvent, id: string) {
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey;
    if (id === pulledId || opensElsewhere) return;
    event.preventDefault();
    setPulledId(id);
  }

  return (
    <ul className={styles.tapes}>
      {items.map((item) => (
        <li key={item.id} className={styles.tape} style={getTapeStyle(item)} data-pulled={item.id === pulledId} data-type={item.type}>
          <Link
            href={item.href}
            aria-label={item.seen ? `${item.title}, vista` : item.title}
            onPointerEnter={(event) => pullOnHover(event, item.id)}
            onClick={(event) => pullBeforeOpening(event, item.id)}
          >
            <span className={styles.spine}>
              <b className={getTitleSize(item.title)}>{item.title}</b>
              <small>{item.seen && "✓"}</small>
            </span>
            <span className={styles.face}>
              {item.posterUrl && <Image src={item.posterUrl} alt="" fill sizes="240px" />}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
