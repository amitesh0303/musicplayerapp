import { Mic2 } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { EmptyState } from './EmptyState';
import { formatCount } from '../../lib/format';

export function ArtistsView() {
  const artists = useLibraryStore((s) => s.getArtists());
  const setRoute = useLibraryStore((s) => s.setRoute);

  if (artists.length === 0) {
    return (
      <EmptyState
        icon={<Mic2 size={28} strokeWidth={1.5} />}
        title="No artists yet"
        description="Import some songs and they'll be grouped into artists automatically."
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <h1 className="mb-5 text-2xl font-semibold tracking-tight text-white">Artists</h1>
      <div className="flex flex-col gap-1">
        {artists.map((artist) => (
          <button
            key={artist.key}
            onClick={() => setRoute({ type: 'artist', key: artist.key })}
            className="group flex items-center gap-4 rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/[0.04]"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 text-lg font-semibold text-zinc-400 ring-1 ring-white/5">
              {artist.artist.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{artist.artist}</p>
              <p className="truncate text-xs text-zinc-500">
                {formatCount(artist.albumCount, 'album')} · {formatCount(artist.trackCount, 'song')}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
