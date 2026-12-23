"use client";

import { Fragment, useRef } from "react";
import Image from "next/image";
import { CatalogImage } from "@/components/ui/catalog-image";
import { useUnwindSpin } from "@/hooks/useUnwindSpin";
import { catalogImageLoader } from "@/lib/catalog-image-loader";
import { PROJECTION_SIZES } from "@/lib/preload-projection";
import { cn } from "@/lib/utils";
import { FRAME_SIZES } from "./Filmstrip";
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
        {sleeveUrl && (
          // Casi siempre está oculta: que no le quite ancho de banda a la escena
          <CatalogImage key={sleeveUrl} src={sleeveUrl} alt="" fill sizes="(min-width: 800px) 38vw, 58vw" fetchPriority="low" />
        )}
      </div>
      <div className={styles.medium}>
        <div ref={surfaceRef} className={styles.surface} data-spinning={isSpinning}>
          {frameUrl && (
            <Fragment key={frameUrl}>
              {/* Sin fundido: se ve desde el HTML, antes de que cargue el JavaScript */}
              <Image
                loader={catalogImageLoader}
                src={frameUrl}
                alt=""
                fill
                sizes={FRAME_SIZES}
                loading="eager"
                fetchPriority="high"
                className={styles.preview}
              />
              <CatalogImage
                src={frameUrl}
                alt={title}
                fill
                sizes={PROJECTION_SIZES}
                // Es el LCP: se pide primero (priority está deprecado en Next 16)
                loading="eager"
                fetchPriority="high"
              />
            </Fragment>
          )}
          <span className={styles.grooves} />
          <span className={styles.label} />
        </div>
      </div>
    </div>
  );
}
