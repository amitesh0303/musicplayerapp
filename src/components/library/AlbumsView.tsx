import { Disc3 } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { Cover } from '../ui/Cover';
import { EmptyState } from './EmptyState';
import { formatCount } from '../../lib/format';

export function AlbumsView() {
  const albums = useLibraryStore((s) => s.getAlbums());
  const setRoute = useLibraryStore((s) => s.setRoute);

  if (albums.length === 0) {
    return (
      <EmptyState
        icon={<Disc3 size={28} strokeWidth={1.5} />}
        title="No albums yet"
        description="Import some songs and they'll be grouped into albums automatically."
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <h1 className="mb-5 text-2xl font-semibold tracking-tight text-white">Albums</h1>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {albums.map((album) => (
          <button
            key={album.key}
            onClick={() => setRoute({ type: 'album', key: album.key })}
            className="group flex flex-col gap-2.5 rounded-xl p-2.5 text-left transition-colors hover:bg-white/[0.04]"
          >
            <Cover
              coverKey={album.coverKey}
              alt={album.album}
              size={200}
              rounded="rounded-lg"
              className="aspect-square w-full shadow-lg shadow-black/40 transition-transform group-hover:scale-[1.02]"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{album.album}</p>
              <p className="truncate text-xs text-zinc-500">
                {album.albumArtist} · {formatCount(album.tracks.length, 'song')}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
