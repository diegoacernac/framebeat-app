import { cache } from "react";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { listMembers, sharedLists } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";

// La lista, solo si quien mira es miembro y aceptó la invitación. Con cache,
// el título de la pestaña y la página comparten una sola consulta.
export const getListForViewer = cache(async (listId: string) => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, access: null };

  const [access] = await db
    .select({ list: sharedLists, role: listMembers.role })
    .from(listMembers)
    .innerJoin(sharedLists, eq(sharedLists.id, listMembers.listId))
    .where(and(eq(listMembers.listId, listId), eq(listMembers.userId, user.id), eq(listMembers.status, "accepted")));

  return { user, access: access ?? null };
});
