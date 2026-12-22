import Image from "next/image";
import { cn } from "@/lib/utils";
import styles from "./filmstrip.module.css";

export type FilmstripFrame = {
  key: string;
  imageUrl: string;
  label: string;
  isActive: boolean;
  onSelect: () => void;
  isDisabled?: boolean;
  // Número de canción, en el centro del disco
  trackNumber?: number;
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
            aria-label={frame.label}
            title={frame.label}
            aria-pressed={frame.isActive}
            disabled={frame.isDisabled}
            onClick={frame.onSelect}
          >
            <Image src={frame.imageUrl} alt="" fill sizes="192px" />
            {frame.trackNumber !== undefined && (
              <span className={styles.trackNumber}>{frame.trackNumber}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
