// Las URLs de pósters llegan del navegador al calificar o añadir a una lista, y
// las ven también otras personas: solo valen las de los catálogos que usa la
// app (los mismos de images.remotePatterns en next.config.ts)
const POSTER_HOSTS = /^(image\.tmdb\.org|[a-z0-9-]+\.mzstatic\.com)$/;

export function isPosterUrl(value: string) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && POSTER_HOSTS.test(url.hostname);
}
