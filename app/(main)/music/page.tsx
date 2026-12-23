import type { Metadata } from "next";
import { AlbumDiscover } from "@/components/music/AlbumDiscover";
import { AlbumWall } from "@/components/music/AlbumWall";
import { MusicStage } from "@/components/music/MusicStage";
import { getTopAlbums } from "@/lib/apple-music";
import { getStageAlbums } from "@/lib/stage-albums";
import { createClient } from "@/lib/supabase/server";
import { getUserAlbums } from "@/lib/user-albums";

const DISCOVER_ID = "descubrir";

export const metadata: Metadata = { title: "Música" };

export default async function MusicPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [topAlbums, collection] = await Promise.all([
    getTopAlbums().catch(() => []),
    user ? getUserAlbums(user.id) : [],
  ]);
  const hasCollection = collection.length > 0;
  const source = hasCollection ? "De tu colección" : "Lo más escuchado en Perú";
  const { albums, openingId } = await getStageAlbums(hasCollection ? collection : topAlbums);

  return (
    // overflow-x-clip: las portadas de los bordes crecen al pasar el mouse
    <main className="flex-1 overflow-x-clip">
      {/* key: al guardar el primer álbum la portada pasa a ser la colección */}
      {openingId && <MusicStage key={source} albums={albums} openingId={openingId} source={source} />}
      {hasCollection && <AlbumWall albums={collection} addHref={`#${DISCOVER_ID}`} />}
      <AlbumDiscover id={DISCOVER_ID} topAlbums={topAlbums} savedIds={user && collection.map(({ id }) => id)} />
    </main>
  );
}
