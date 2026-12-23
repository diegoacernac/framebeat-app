import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import { CreateListForm } from "../../../../components/lists/CreateListForm";

export const metadata: Metadata = { title: "Nueva lista" };

export default async function NewListPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    // El título de la página es el propio campo de nombre
    <main className="flex w-full flex-1 flex-col animate-in fade-in duration-300 min-[50rem]:min-h-[calc(100svh-var(--header-height))]">
      <h1 className="sr-only">Nueva lista</h1>
      <CreateListForm />
    </main>
  );
}