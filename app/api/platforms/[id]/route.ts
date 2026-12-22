import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userPlatforms } from "@/lib/db/schema";
import { isPlatformId } from "@/lib/platforms";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };

async function getRequestContext({ params }: Context) {
  const providerId = Number((await params).id);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  if (!isPlatformId(providerId)) {
    return { error: NextResponse.json({ error: "Plataforma desconocida" }, { status: 400 }) };
  }
  return { userId: user.id, providerId };
}

// Marca una plataforma como mía
export async function PUT(_request: Request, context: Context) {
  const { error, userId, providerId } = await getRequestContext(context);
  if (error) return error;

  await db.insert(userPlatforms).values({ userId, providerId }).onConflictDoNothing();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: Context) {
  const { error, userId, providerId } = await getRequestContext(context);
  if (error) return error;

  await db
    .delete(userPlatforms)
    .where(and(eq(userPlatforms.userId, userId), eq(userPlatforms.providerId, providerId)));
  return NextResponse.json({ ok: true });
}
