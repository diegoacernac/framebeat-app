import { ExploreSection, type ExploreSearchParams } from "@/components/discover/ExploreSection";
import { createClient } from "@/lib/supabase/server";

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
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 p-4 sm:p-8 lg:max-w-page">
        <h1 className="text-2xl font-semibold">¿Qué vemos?</h1>
        <ExploreSection params={params} userId={user?.id ?? null} />
      </main>
    </div>
  );
}
