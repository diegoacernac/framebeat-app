import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { catalogImageLoader } from "@/lib/catalog-image-loader";

// Lo que ocupa la imagen grande de una portada (Projection)
export const PROJECTION_SIZES = "(min-width: 800px) 58vw, 100vw";

// Adelanta la imagen grande al acercarse a su cuadro en la tira, para que
// elegirla se sienta inmediato
export function preloadProjection(imageUrl: string | null) {
  if (!imageUrl) return;
  const { props } = getImageProps({
    src: imageUrl,
    alt: "",
    fill: true,
    sizes: PROJECTION_SIZES,
    loader: catalogImageLoader,
  });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes });
}
