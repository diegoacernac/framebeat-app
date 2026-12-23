import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { getViewer } from "@/lib/viewer";

// Las estadísticas viven en el perfil: esta ruta queda para los enlaces guardados
export default async function StatsPage() {
  const user = await getViewer();
  if (!user) redirect("/login");

  const profile = await db.query.profiles.findFirst({ where: eq(profiles.userId, user.id) });
  redirect(profile ? `/u/${profile.username}` : "/onboarding/username");
}
