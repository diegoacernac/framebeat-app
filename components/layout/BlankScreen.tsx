import type { ReactNode } from "react";
import { Stage } from "@/components/media/Stage";
import filmstripStyles from "@/components/media/filmstrip.module.css";
import { StageTitle } from "@/components/ui/stage-title";
import styles from "./blank-screen.module.css";

// Cuando no hay nada que mostrar: el proyector encendido y la tira sin cuadros
export function BlankScreen({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="flex w-full flex-1 flex-col overflow-x-clip">
      <Stage
        head={
          <>
            <StageTitle title={title} />
            <p className="max-w-[48ch] font-sans text-[15px] text-foreground/75">{description}</p>
          </>
        }
        body={<div className="flex flex-wrap gap-2">{actions}</div>}
        projection={<div className={styles.light} />}
        strip={
          <div className={filmstripStyles.strip} aria-hidden>
            <div className={filmstripStyles.frames}>
              <div className={styles.emptyFrames} />
            </div>
          </div>
        }
      />
    </main>
  );
}
