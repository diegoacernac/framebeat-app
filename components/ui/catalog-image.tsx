"use client";

import { useState, useSyncExternalStore, type ComponentProps } from "react";
import Image from "next/image";
import { catalogImageLoader } from "@/lib/catalog-image-loader";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof Image>, "loader" | "onLoad" | "onError" | "src"> & { src: string };

// Las que ya se vieron en esta visita: al volver a una página no se repite el
// fundido
const loadedImages = new Set<string>();
const neverChanges = () => () => {};

// Imagen de TMDB o Apple que aparece con un fundido cuando está lista. Si
// cambia de src, necesita una key.
export function CatalogImage({ src, alt, className, style, ...props }: Props) {
  const imageKey = `${src}|${props.sizes}`;
  // En el servidor, y al hidratar, ninguna se ha visto todavía
  const wasLoaded = useSyncExternalStore(
    neverChanges,
    () => loadedImages.has(imageKey),
    () => false
  );
  const [isFadingIn, setIsFadingIn] = useState(false);
  const [usesOriginal, setUsesOriginal] = useState(false);

  function reveal() {
    if (!wasLoaded) setIsFadingIn(true);
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      loader={catalogImageLoader}
      unoptimized={usesOriginal}
      onLoad={() => {
        reveal();
        loadedImages.add(imageKey);
      }}
      // Si falla el tamaño pedido queda la original; si también falla, al menos
      // se lee el texto alternativo
      onError={() => (usesOriginal ? reveal() : setUsesOriginal(true))}
      // La duración va suelta: duration-* cambiaría también la del hover
      className={cn(isFadingIn && "animate-in fade-in [animation-duration:400ms]", className)}
      style={isFadingIn || wasLoaded ? style : { ...style, opacity: 0 }}
    />
  );
}
