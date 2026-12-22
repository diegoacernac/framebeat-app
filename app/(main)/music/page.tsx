import { AlbumSearch } from "@/components/media/AlbumSearch";
import { getTopAlbums } from "@/lib/apple-music";

export default async function MusicPage() {
  const topAlbums = await getTopAlbums().catch(() => []);

  return (
    // overflow-x-clip: las portadas van de borde a borde (ver PosterSheet)
    <div className="flex flex-1 flex-col overflow-x-clip">
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 p-4 sm:p-8 lg:max-w-page">
        <h1 className="text-2xl font-semibold">Música</h1>
        <AlbumSearch topAlbums={topAlbums} />
      </main>
    </div>
  );
}
