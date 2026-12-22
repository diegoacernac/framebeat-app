import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userPlatforms } from "@/lib/db/schema";
import { PLATFORMS, type PlatformOption } from "@/lib/platforms";
import { getProviderLogoUrl, tmdbFetch, type WatchProvider } from "@/lib/tmdb";

export async function getUserPlatformIds(userId: string) {
  const rows = await db
    .select({ id: userPlatforms.providerId })
    .from(userPlatforms)
    .where(eq(userPlatforms.userId, userId));
  return rows.map((row) => row.id);
}

// La lista de plataformas con el logo de TMDB. Sin logos se puede elegir igual
export async function getPlatformOptions(): Promise<PlatformOption[]> {
  const providers = await tmdbFetch<{ results: WatchProvider[] }>("/watch/providers/movie", {
    watch_region: "PE",
  })
    .then((data) => data.results)
    .catch(() => []);

  return PLATFORMS.map(({ id, name }) => {
    const logoPath = providers.find((provider) => provider.provider_id === id)?.logo_path ?? null;
    return { id, name, logoUrl: getProviderLogoUrl(logoPath, "w92") };
  });
}
