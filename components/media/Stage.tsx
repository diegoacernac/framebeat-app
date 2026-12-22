import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./stage.module.css";

// La sinopsis crece con el alto de la pantalla, igual que la imagen
export const synopsisClass =
  "max-w-[68ch] font-sans text-[15px] leading-relaxed text-foreground/75 min-[50rem]:text-[clamp(15px,2.2svh,19px)]";

// Cabecera grande (portada de Inicio, fichas, álbum y sus esqueletos). En web
// ocupa la pantalla junto con la tira; el texto arranca al ras superior de la
// imagen y termina al ras inferior.
export function Stage({
  head,
  body,
  projection,
  strip,
}: {
  head: ReactNode;
  body: ReactNode;
  projection: ReactNode;
  strip?: ReactNode;
}) {
  return (
    <div className={cn(styles.stage, strip && styles.withStrip)}>
      <section className={styles.grid}>
        <div className={styles.copy}>
          <div className="space-y-3">{head}</div>
          <div className={styles.body}>{body}</div>
        </div>
        <div className={styles.projection}>{projection}</div>
      </section>
      {strip}
    </div>
  );
}
