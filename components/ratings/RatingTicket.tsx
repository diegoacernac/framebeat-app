import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { sectionTitleClass } from "@/components/layout/FullSection";
import styles from "./rating-ticket.module.css";

export const TICKET_STAR_SIZE = 52;

// Entrada de cine con el póster en el talón: aquí se califica. children es el
// formulario; sin sesión se invita a entrar.
export function RatingTicket({
  heading,
  detail,
  posterUrl,
  children,
}: {
  heading: string;
  detail: string;
  posterUrl: string | null;
  children: ReactNode;
}) {
  return (
    <div className={styles.ticket}>
      <div className={styles.main}>
        <div className="space-y-2">
          <h2 className={sectionTitleClass}>{heading}</h2>
          <p className="text-sm text-muted-foreground">{detail}</p>
        </div>
        {children ?? (
          <p>
            <Link href="/login" className="font-semibold underline underline-offset-4">
              Inicia sesión
            </Link>{" "}
            para calificar.
          </p>
        )}
      </div>
      <div className={styles.stub}>
        {posterUrl && <Image src={posterUrl} alt="" fill sizes="380px" className="object-cover" />}
      </div>
    </div>
  );
}
