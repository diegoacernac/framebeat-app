import sharp from "sharp";

// Color dominante de un póster en OKLCH: solo tono e intensidad. La
// luminosidad la fija cada tema (globals.css), así el texto siempre contrasta.
export type PosterTint = { hue: number; chroma: number };

const HUE_BINS = 24;
const MIN_CHROMA = 0.04;
const MAX_CHROMA = 0.15;
const REVALIDATE_SECONDS = 86400;

// Las URLs de pósters guardados en listas llegan del navegador: el servidor
// solo descarga imágenes de los catálogos que usa la app
const POSTER_HOSTS = /^(image\.tmdb\.org|[a-z0-9-]+\.mzstatic\.com)$/;

// La imagen de una URL nunca cambia, así que el color se calcula una sola vez
const tintsByUrl = new Map<string, PosterTint>();

function getThumbnailUrl(posterUrl: string) {
  if (!URL.canParse(posterUrl)) return null;
  const url = new URL(posterUrl);
  if (url.protocol !== "https:" || !POSTER_HOSTS.test(url.hostname)) return null;
  return posterUrl.replace(/\/t\/p\/\w+\//, "/t/p/w92/").replace(/\/\d+x\d+bb\./, "/100x100bb.");
}

function toHueAndChroma(red: number, green: number, blue: number): PosterTint {
  const [r, g, b] = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  // Matrices estándar sRGB lineal → OKLab
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const labA = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const labB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    chroma: Math.hypot(labA, labB),
    hue: ((Math.atan2(labB, labA) * 180) / Math.PI + 360) % 360,
  };
}

// Agrupa los píxeles por tono y gana el grupo con más color, no el más
// frecuente: casi todos los pósters son mayormente negros
function pickDominant(pixels: Buffer): PosterTint | null {
  const bins = Array.from({ length: HUE_BINS }, () => ({ weight: 0, hue: 0, chroma: 0 }));
  for (let i = 0; i < pixels.length; i += 3) {
    const { hue, chroma } = toHueAndChroma(pixels[i], pixels[i + 1], pixels[i + 2]);
    const bin = bins[Math.floor((hue / 360) * HUE_BINS) % HUE_BINS];
    const weight = chroma ** 2;
    bin.weight += weight;
    bin.hue += hue * weight;
    bin.chroma += chroma * weight;
  }
  const best = bins.reduce((a, b) => (b.weight > a.weight ? b : a));
  if (best.weight === 0) return null;

  const chroma = Math.min(MAX_CHROMA, Math.max(MIN_CHROMA, best.chroma / best.weight));
  return { hue: Math.round(best.hue / best.weight), chroma: Number(chroma.toFixed(3)) };
}

// null si no hay póster o no se pudo leer: la página se queda con el color base
export async function getPosterTint(posterUrl: string | null): Promise<PosterTint | null> {
  const thumbnailUrl = posterUrl && getThumbnailUrl(posterUrl);
  if (!thumbnailUrl) return null;

  const known = tintsByUrl.get(thumbnailUrl);
  if (known) return known;

  try {
    const res = await fetch(thumbnailUrl, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    const pixels = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(32, 48, { fit: "fill" })
      .toColourspace("srgb")
      .removeAlpha()
      .raw()
      .toBuffer();
    const tint = pickDominant(pixels);
    if (tint) tintsByUrl.set(thumbnailUrl, tint);
    return tint;
  } catch {
    return null;
  }
}
