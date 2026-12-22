"use client";

import type { ComponentProps } from "react";
import Link from "next/link";

// Enlace a una sección de la misma página. Next no vuelve a bajar si la
// dirección ya termina en esa ancla, así que se baja a mano.
export function AnchorLink({ href, ...props }: ComponentProps<typeof Link> & { href: `#${string}` }) {
  return (
    <Link href={href} onClick={() => document.getElementById(href.slice(1))?.scrollIntoView()} {...props} />
  );
}
