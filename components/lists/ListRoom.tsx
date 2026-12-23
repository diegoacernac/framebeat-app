import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { CatalogImage } from "@/components/ui/catalog-image";
import type { ListTitle } from "@/lib/list-scenes";
import { cn } from "@/lib/utils";
import { SeenProgress } from "./SeenProgress";
import styles from "./rooms.module.css";

const LONG_TITLE = 14;

// Una lista a pantalla completa en "Mis listas": de fondo, la escena de lo que
// toca ver; abajo, todos sus pósters.
export function ListRoom({
  id,
  title,
  description,
  isSharedWithMe,
  items,
  nextTitle,
  sceneUrl,
  isFirst,
  isLast,
  children,
}: {
  id: string;
  title: string;
  description: string | null;
  isSharedWithMe: boolean;
  items: ListTitle[];
  // Lo primero que falta ver; null si ya vio todo
  nextTitle: string | null;
  sceneUrl: string | null;
  isFirst: boolean;
  isLast: boolean;
  // Encabezado de la página, solo en la primera
  children?: ReactNode;
}) {
  return (
    <section id={id} data-room={title} className={cn(styles.room, isFirst && styles.first, isLast && styles.last)}>
      <div className={styles.scene}>
        {sceneUrl && (
          <Image
            src={sceneUrl}
            alt=""
            fill
            // Una escena 16:9 que cubre un móvil vertical mide de ancho 1.78 veces el alto
            sizes="max(100vw, 178vh)"
            loading={isFirst ? "eager" : "lazy"}
            fetchPriority={isFirst ? "high" : "auto"}
          />
        )}
      </div>
      {children}
      <div className={styles.info}>
        <div className="min-w-0 space-y-3">
          <h2 className={cn(styles.title, title.length > LONG_TITLE && styles.longTitle)}>{title}</h2>
          {description && <p className="line-clamp-2 max-w-[60ch] font-sans text-white/80">{description}</p>}
        </div>
        <div className="w-full shrink-0 space-y-3 min-[50rem]:w-72">
          {nextTitle && (
            <p className="line-clamp-2 text-sm">
              Sigue <b>{nextTitle}</b>
            </p>
          )}
          <SeenProgress items={items} />
          {isSharedWithMe && <p className="text-sm text-white/80">Compartida contigo</p>}
          <Button asChild size="lg" className="w-full">
            <Link href={`/lists/${id}`}>Abrir lista</Link>
          </Button>
        </div>
      </div>
      {items.length > 0 && (
        <ul className={styles.posters}>
          {items.map((item, index) => (
            <li key={item.id} style={{ "--index": index } as CSSProperties}>
              <Link
                href={item.href}
                data-seen={item.seen}
                title={item.title}
                aria-label={item.seen ? `${item.title}, vista` : item.title}
              >
                {item.posterUrl && (
                  <CatalogImage src={item.posterUrl} alt="" fill sizes="(min-width: 50rem) 17vw, 28vw" />
                )}
                {item.seen && (
                  <span className={styles.seen}>
                    <CheckIcon size={12} weight="bold" />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
