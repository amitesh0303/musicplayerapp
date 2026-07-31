import { ChevronLeft, Play } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { usePlayerStore } from '../../store/playerStore';
import { Cover } from '../ui/Cover';
import { formatCount } from '../../lib/format';

export function ArtistView({ artistKey }: { artistKey: string }) {
  const artists = useLibraryStore((s) => s.getArtists());
  const setRoute = useLibraryStore((s) => s.setRoute);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const artist = artists.find((a) => a.key === artistKey);

  if (!artist) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <button onClick={() => setRoute({ type: 'artists' })} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
          <ChevronLeft size={16} /> Back to Artists
        </button>
        <p className="mt-6 text-sm text-zinc-500">This artist is no longer available.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <button onClick={() => setRoute({ type: 'artists' })} className="mb-5 flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
        <ChevronLeft size={16} /> Back to Artists
      </button>

      <div className="mb-6 flex items-end gap-5">
        <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-800 to-fuchsia-900 text-4xl font-bold text-white shadow-2xl shadow-black/40">
          {artist.artist.charAt(0).toUpperCase()}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Artist</span>
          <h1 className="text-3xl font-bold tracking-tight text-white">{artist.artist}</h1>
          <p className="text-sm text-zinc-400">
            {formatCount(artist.albumCount, 'album')} · {formatCount(artist.trackCount, 'song')}
          </p>
          <button
            onClick={() => playQueue(artist.tracks, 0, artist.artist)}
            className="mt-2 flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-950/40 transition-opacity hover:opacity-90"
          >
            <Play size={15} fill="currentColor" />
            Play all
          </button>
        </div>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-zinc-200">Albums</h2>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {artist.albums.map((album) => (
          <button
            key={album.key}
            onClick={() => setRoute({ type: 'album', key: album.key })}
            className="group flex flex-col gap-2.5 rounded-xl p-2.5 text-left transition-colors hover:bg-white/[0.04]"
          >
            <Cover
              coverKey={album.coverKey}
              alt={album.album}
              size={160}
              rounded="rounded-lg"
              className="aspect-square w-full shadow-lg shadow-black/40 transition-transform group-hover:scale-[1.02]"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{album.album}</p>
              <p className="truncate text-xs text-zinc-500">{formatCount(album.tracks.length, 'song')}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
