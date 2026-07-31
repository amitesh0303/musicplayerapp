import { useState } from 'react';
import { ChevronLeft, ListMusic, Pencil, Play, Trash2 } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { usePlayerStore } from '../../store/playerStore';
import { TrackList } from './TrackList';
import { EmptyState } from './EmptyState';
import { formatCount } from '../../lib/format';

export function PlaylistView({ playlistId }: { playlistId: string }) {
  const playlist = useLibraryStore((s) => s.playlists.find((p) => p.id === playlistId));
  const tracksById = useLibraryStore((s) => s.tracksById);
  const setRoute = useLibraryStore((s) => s.setRoute);
  const renamePlaylist = useLibraryStore((s) => s.renamePlaylist);
  const removePlaylist = useLibraryStore((s) => s.removePlaylist);
  const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);
  const playQueue = usePlayerStore((s) => s.playQueue);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist?.name ?? '');

  if (!playlist) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <button onClick={() => setRoute({ type: 'playlists' })} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
          <ChevronLeft size={16} /> Back to Playlists
        </button>
        <p className="mt-6 text-sm text-zinc-500">This playlist no longer exists.</p>
      </div>
    );
  }

  const tracks = playlist.trackIds.map((id) => tracksById.get(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const commitRename = () => {
    setEditing(false);
    if (name.trim() && name.trim() !== playlist.name) {
      renamePlaylist(playlist.id, name.trim());
    } else {
      setName(playlist.name);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <button onClick={() => setRoute({ type: 'playlists' })} className="mb-5 flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
        <ChevronLeft size={16} /> Back to Playlists
      </button>

      <div className="mb-6 flex items-end gap-5">
        <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 text-zinc-600 shadow-2xl shadow-black/50 ring-1 ring-white/5">
          <ListMusic size={48} strokeWidth={1.5} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Playlist</span>
          {editing ? (
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => e.key === 'Enter' && commitRename()}
              className="w-fit max-w-full rounded-lg border border-violet-500/50 bg-white/5 px-2 py-1 text-3xl font-bold tracking-tight text-white outline-none"
            />
          ) : (
            <div className="group flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-white">{playlist.name}</h1>
              <button onClick={() => setEditing(true)} className="text-zinc-500 opacity-0 transition-opacity group-hover:opacity-100 hover:text-zinc-200">
                <Pencil size={16} />
              </button>
            </div>
          )}
          <p className="text-sm text-zinc-400">{formatCount(tracks.length, 'song')}</p>
          <div className="mt-2 flex items-center gap-2">
            <button
              disabled={tracks.length === 0}
              onClick={() => playQueue(tracks, 0, playlist.name)}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-950/40 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play size={15} fill="currentColor" />
              Play
            </button>
            <button
              onClick={() => {
                removePlaylist(playlist.id);
                setRoute({ type: 'playlists' });
              }}
              className="flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.04] px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10"
            >
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        </div>
      </div>

      {tracks.length === 0 ? (
        <EmptyState
          icon={<ListMusic size={28} strokeWidth={1.5} />}
          title="This playlist is empty"
          description='Add songs using the "•••" menu on any track in your library.'
        />
      ) : (
        <TrackList
          tracks={tracks}
          queueLabel={playlist.name}
          onRemoveFromPlaylist={(trackId) => removeFromPlaylist(playlist.id, trackId)}
        />
      )}
    </div>
  );
}
