import { NextResponse } from "next/server";
import { z } from "zod";
import { findSoundtrack, getAlbum } from "@/lib/apple-music";
import { getSoundtrackInfo } from "@/lib/tmdb";

const paramsSchema = z.object({
  kind: z.enum(["movie", "tv", "album"]),
  id: z.coerce.number().int().positive(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> }
) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ error: "Título inválido" }, { status: 400 });

  try {
    const { kind, id } = parsed.data;
    const album =
      kind === "album" ? await getAlbum(String(id)) : await findSoundtrack(await getSoundtrackInfo(kind, id));
    return NextResponse.json({ album }, { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch (error) {
    console.error("[soundtrack]", error);
    return NextResponse.json({ error: "No se pudo buscar la banda sonora" }, { status: 502 });
  }
}
