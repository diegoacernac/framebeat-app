import type { Metadata } from "next";
import { ExploreSection, type ExploreSearchParams } from "@/components/discover/ExploreSection";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "¿Qué vemos?" };

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<ExploreSearchParams>;
}) {
  const supabase = await createClient();
  const [
    params,
    {
      data: { user },
    },
  ] = await Promise.all([searchParams, supabase.auth.getUser()]);

  return (
    // overflow-x-clip: los pósters van de borde a borde (ver PosterSheet)
    <div className="flex flex-1 flex-col overflow-x-clip">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:p-8 lg:max-w-page">
        <ExploreSection titleAs="h1" params={params} userId={user?.id ?? null} />
      </main>
    </div>
  );
}
