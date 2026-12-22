// Plataformas por suscripción en Perú, con su id de TMDB (el mismo para
// películas y series). Única lista: la usan los filtros, "Mis plataformas" y
// los enlaces de "Dónde verla". Si una deja de dar resultados, revisar si TMDB
// le cambió el id: pasó con HBO Max (384 → 1899).
export const PLATFORMS = [
  { id: 8, name: "Netflix" },
  { id: 119, name: "Prime Video" },
  { id: 337, name: "Disney+" },
  { id: 1899, name: "HBO Max" },
  { id: 350, name: "Apple TV" },
  { id: 531, name: "Paramount+" },
  { id: 283, name: "Crunchyroll" },
  { id: 11, name: "MUBI" },
  { id: 457, name: "ViX" },
  { id: 167, name: "Claro video" },
  { id: 339, name: "Movistar TV" },
  { id: 467, name: "DIRECTV GO" },
] as const;

export type PlatformOption = { id: number; name: string; logoUrl: string | null };

export const isPlatformId = (id: number) => PLATFORMS.some((platform) => platform.id === id);
