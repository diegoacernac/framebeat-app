"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Cada página nueva abre desde arriba; "atrás" y "adelante" conservan la
// posición que restaura el navegador. Next no siempre sube: si el esqueleto de
// carga entra en la pantalla lo da por visible, y luego Chrome (scroll
// anchoring) regresa a la posición de la página anterior.
export function ScrollToTop() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const poppedPathname = useRef<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      poppedPathname.current = window.location.pathname;
    };
    // En captura: corre antes que el listener de Next, que pinta la página
    window.addEventListener("popstate", onPopState, true);
    return () => window.removeEventListener("popstate", onPopState, true);
  }, []);

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    const isBackOrForward = poppedPathname.current === pathname;
    poppedPathname.current = null;
    if (isBackOrForward || window.location.hash) return;

    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
