"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Aparece al entrar en pantalla. Hace falta porque las tandas se cargan antes
// de que se vean: una animación al montar terminaría fuera de la vista.
export function RevealOnScroll({
  delayMs = 0,
  className,
  children,
}: {
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        visible
          ? "animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-500 motion-reduce:animate-none"
          : "opacity-0",
        className
      )}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}
