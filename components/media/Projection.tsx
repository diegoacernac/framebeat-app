"use client";

import { useRef } from "react";
import Image from "next/image";
import { useUnwindSpin } from "@/hooks/useUnwindSpin";
import { cn } from "@/lib/utils";
import styles from "./projection.module.css";

// El gesto de la marca: el cuadro de cine (frame) se encoge hasta ser un disco
// (beat) y sale de su funda. El disco solo gira mientras suena algo.
export function Projection({
  title,
  frameUrl,
  sleeveUrl,
  isRecord,
  isSpinning,
}: {
  title: string;
  frameUrl: string | null;
  sleeveUrl: string | null;
  isRecord: boolean;
  isSpinning: boolean;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useUnwindSpin(surfaceRef, isRecord);

  return (
    <div className={cn(styles.projection, isRecord && styles.record)}>
      <div className={styles.sleeve}>
        {sleeveUrl && <Image src={sleeveUrl} alt="" fill sizes="(min-width: 800px) 34vw, 58vw" />}
      </div>
      <div className={styles.medium}>
        <div ref={surfaceRef} className={styles.surface} data-spinning={isSpinning}>
          {frameUrl && (
            <Image
              key={frameUrl}
              src={frameUrl}
              alt={title}
              fill
              sizes="(min-width: 800px) 58vw, 100vw"
              // Es el LCP: se pide primero (priority está deprecado en Next 16)
              loading="eager"
              fetchPriority="high"
            />
          )}
          <span className={styles.grooves} />
          <span className={styles.label} />
        </div>
      </div>
    </div>
  );
}
