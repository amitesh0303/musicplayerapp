import { ListMusic, Plus } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { EmptyState } from './EmptyState';
import { formatCount } from '../../lib/format';

export function PlaylistsView() {
  const playlists = useLibraryStore((s) => s.playlists);
  const setRoute = useLibraryStore((s) => s.setRoute);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);

  if (playlists.length === 0) {
    return (
      <EmptyState
        icon={<ListMusic size={28} strokeWidth={1.5} />}
        title="No playlists yet"
        description="Create a playlist and add songs from your library."
        action={
          <button
            onClick={() => createPlaylist('New Playlist')}
            className="mt-2 flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-950/40 transition-opacity hover:opacity-90"
          >
            <Plus size={15} />
            New playlist
          </button>
        }
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Playlists</h1>
        <button
          onClick={() => createPlaylist('New Playlist')}
          className="flex items-center gap-1.5 rounded-full border border-white/5 bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white"
        >
          <Plus size={15} />
          New
        </button>
      </div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {playlists.map((playlist) => (
          <button
            key={playlist.id}
            onClick={() => setRoute({ type: 'playlist', id: playlist.id })}
            className="group flex flex-col gap-2.5 rounded-xl p-2.5 text-left transition-colors hover:bg-white/[0.04]"
          >
            <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-900 text-zinc-600 shadow-lg shadow-black/40 ring-1 ring-white/5 transition-transform group-hover:scale-[1.02]">
              <ListMusic size={36} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{playlist.name}</p>
              <p className="truncate text-xs text-zinc-500">{formatCount(playlist.trackIds.length, 'song')}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
