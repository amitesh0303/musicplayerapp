import { Disc3, Heart, ListMusic, Mic2, Music, Plus, Waves } from 'lucide-react';
import clsx from 'clsx';
import { useLibraryStore } from '../../store/libraryStore';
import type { ViewRoute } from '../../types';

const NAV_ITEMS: { route: ViewRoute; label: string; icon: typeof Music }[] = [
  { route: { type: 'songs' }, label: 'Songs', icon: Music },
  { route: { type: 'albums' }, label: 'Albums', icon: Disc3 },
  { route: { type: 'artists' }, label: 'Artists', icon: Mic2 },
  { route: { type: 'favorites' }, label: 'Favorites', icon: Heart },
];

export function Sidebar() {
  const route = useLibraryStore((s) => s.route);
  const setRoute = useLibraryStore((s) => s.setRoute);
  const playlists = useLibraryStore((s) => s.playlists);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);

  const isActive = (r: ViewRoute) => route.type === r.type;

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-white/5 bg-zinc-950/60 px-3 py-4">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-900/40">
          <Waves size={18} strokeWidth={2.2} />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-zinc-100">Wave</span>
      </div>

      <nav className="flex flex-col gap-0.5">
        {NAV_ITEMS.map(({ route: itemRoute, label, icon: Icon }) => (
          <button
            key={label}
            onClick={() => setRoute(itemRoute)}
            className={clsx(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
              isActive(itemRoute)
                ? 'bg-white/10 text-white'
                : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200',
            )}
          >
            <Icon size={17} strokeWidth={2} className={isActive(itemRoute) ? 'text-violet-400' : ''} />
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-6 flex items-center justify-between px-2">
        <button
          onClick={() => setRoute({ type: 'playlists' })}
          className={clsx(
            'text-xs font-semibold uppercase tracking-wider transition-colors',
            route.type === 'playlists' ? 'text-violet-400' : 'text-zinc-500 hover:text-zinc-300',
          )}
        >
          Playlists
        </button>
        <button
          onClick={() => createPlaylist('New Playlist')}
          className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200"
          title="New playlist"
          aria-label="Create playlist"
        >
          <Plus size={15} />
        </button>
      </div>

      <div className="mt-1 flex flex-1 flex-col gap-0.5 overflow-y-auto pb-2">
        {playlists.length === 0 ? (
          <p className="px-3 py-3 text-xs leading-relaxed text-zinc-600">
            No playlists yet. Create one and add songs from anywhere in your library.
          </p>
        ) : (
          playlists.map((playlist) => {
            const active = route.type === 'playlist' && route.id === playlist.id;
            return (
              <button
                key={playlist.id}
                onClick={() => setRoute({ type: 'playlist', id: playlist.id })}
                className={clsx(
                  'flex items-center gap-3 truncate rounded-lg px-3 py-2 text-left text-sm transition-colors',
                  active ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200',
                )}
              >
                <ListMusic size={16} className={clsx('shrink-0', active ? 'text-violet-400' : 'text-zinc-500')} />
                <span className="truncate">{playlist.name}</span>
              </button>
            );
          })
        )}
      </div>

      <div className="mt-auto rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-[11px] leading-relaxed text-zinc-500">
        Everything stays on this device. No accounts, no uploads, no network required.
      </div>
    </aside>
  );
}
