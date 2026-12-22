import { NextResponse } from "next/server";
import { getAlbum } from "@/lib/apple-music";
import { createClient } from "@/lib/supabase/server";
import { addUserAlbum, removeUserAlbum } from "@/lib/user-albums";

type Context = { params: Promise<{ id: string }> };

async function getRequestContext({ params }: Context) {
  const { id: albumId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  return { userId: user.id, albumId };
}

// Guarda un álbum en mi colección. Los datos se piden a Apple y no al
// navegador: la ficha del álbum es compartida entre usuarios.
export async function PUT(_request: Request, context: Context) {
  const { error, userId, albumId } = await getRequestContext(context);
  if (error) return error;

  try {
    const album = await getAlbum(albumId);
    if (!album) return NextResponse.json({ error: "Álbum no encontrado" }, { status: 404 });
    await addUserAlbum(userId, album);
    return NextResponse.json({ ok: true });
  } catch (cause) {
    console.error("[albums/collection]", cause);
    return NextResponse.json({ error: "No se pudo guardar el álbum" }, { status: 502 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  const { error, userId, albumId } = await getRequestContext(context);
  if (error) return error;

  await removeUserAlbum(userId, albumId);
  return NextResponse.json({ ok: true });
}
