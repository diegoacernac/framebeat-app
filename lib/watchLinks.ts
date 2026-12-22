import type { WatchProvider } from "@/lib/tmdb";

type LinkBuilder = (title: string) => string;

const searchPrimeVideo: LinkBuilder = (title) =>
  `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(title)}`;
const searchAppleTv: LinkBuilder = (title) =>
  `https://tv.apple.com/pe/search?term=${encodeURIComponent(title)}`;

// TMDB no da un link directo a la ficha del título dentro de cada plataforma,
// así que armamos la URL de búsqueda de cada una y le pasamos el título. Se
// abren con la sesión que ya tenga el navegador o la app.
// IDs de provider de TMDB para Perú (ver lib/platforms.ts).
const PROVIDER_URL: Record<number, LinkBuilder> = {
  8: (title) => `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
  337: (title) => `https://www.disneyplus.com/search?q=${encodeURIComponent(title)}`,
  1899: (title) => `https://play.hbomax.com/search/result?q=${encodeURIComponent(title)}`,
  283: (title) => `https://www.crunchyroll.com/es/search?q=${encodeURIComponent(title)}`,
  11: (title) => `https://mubi.com/es/search/films?query=${encodeURIComponent(title)}`,
  457: (title) => `https://vix.com/es-es/search?q=${encodeURIComponent(title)}`,
  300: (title) => `https://pluto.tv/latam/search?q=${encodeURIComponent(title)}`,
  538: (title) => `https://watch.plex.tv/search?q=${encodeURIComponent(title)}`,
  // Estas no aceptan el título en la URL: se abre su buscador o su portada
  531: () => "https://www.paramountplus.com/pe/search/",
  167: () => "https://www.clarovideo.com/peru/",
  467: () => "https://www.directvgo.com/pe/home",
};

// Amazon y Apple tienen un id por tienda y por cada canal ("Universal+ Amazon
// Channel"), pero todo se busca en el mismo sitio
function getStoreUrl(providerName: string): LinkBuilder | undefined {
  if (/amazon/i.test(providerName)) return searchPrimeVideo;
  if (/apple tv/i.test(providerName)) return searchAppleTv;
}

export function getProviderLink(provider: WatchProvider, title: string, fallbackLink: string) {
  const buildUrl = PROVIDER_URL[provider.provider_id] ?? getStoreUrl(provider.provider_name);
  return buildUrl?.(title) ?? fallbackLink;
}
