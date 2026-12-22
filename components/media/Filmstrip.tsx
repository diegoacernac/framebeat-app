import Image from "next/image";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { resizeTmdbImage } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import styles from "./filmstrip.module.css";

export type FilmstripFrame = {
  key: string;
  imageUrl: string | null;
  label: string;
  isActive: boolean;
  onSelect: () => void;
  isDisabled?: boolean;
  // Número de canción, en el centro del disco
  trackNumber?: number;
  // Marca ✓ en la esquina
  isSeen?: boolean;
};

// Tira de película de borde a borde. En modo "Escuchar" los cuadros son discos.
export function Filmstrip({
  label,
  frames,
  isRecords,
}: {
  label: string;
  frames: FilmstripFrame[];
  isRecords: boolean;
}) {
  return (
    <div className={cn(styles.strip, isRecords && styles.records)}>
      <div role="group" aria-label={label} className={styles.frames}>
        {frames.map((frame) => (
          <button
            key={frame.key}
            type="button"
            aria-label={frame.isSeen ? `${frame.label}, vista` : frame.label}
            title={frame.label}
            aria-pressed={frame.isActive}
            disabled={frame.isDisabled}
            onClick={frame.onSelect}
          >
            {/* Sin partir de la imagen original: aquí es una miniatura */}
            {frame.imageUrl && <Image src={resizeTmdbImage(frame.imageUrl, "w780")!} alt="" fill sizes="192px" />}
            {frame.isSeen && (
              <span className={styles.seen}>
                <CheckIcon size={12} weight="bold" />
              </span>
            )}
            {frame.trackNumber !== undefined && (
              <span className={styles.trackNumber}>{frame.trackNumber}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
