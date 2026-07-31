import { Heart, ListEnd, ListPlus, MoreHorizontal, Pause, Play, Plus, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import type { Track } from '../../types';
import { Cover } from '../ui/Cover';
import { formatDuration } from '../../lib/format';
import { usePlayerStore } from '../../store/playerStore';
import { useLibraryStore } from '../../store/libraryStore';
import { Menu, MenuItem, MenuLabel } from '../ui/Menu';

interface TrackRowProps {
  track: Track;
  index: number;
  tracks: Track[];
  queueLabel?: string;
  showAlbum?: boolean;
  showIndex?: boolean;
  onRemoveFromPlaylist?: () => void;
}

export function TrackRow({ track, index, tracks, queueLabel, showAlbum = true, showIndex = true, onRemoveFromPlaylist }: TrackRowProps) {
  const currentTrack = usePlayerStore((s) => s.currentTrack());
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const playPause = usePlayerStore((s) => s.playPause);
  const addToQueueNext = usePlayerStore((s) => s.addToQueueNext);
  const addToQueueEnd = usePlayerStore((s) => s.addToQueueEnd);

  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const removeTrack = useLibraryStore((s) => s.removeTrack);
  const playlists = useLibraryStore((s) => s.playlists);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);

  const isCurrent = currentTrack?.id === track.id;
  const isThisPlaying = isCurrent && isPlaying;

  const handlePlay = () => {
    if (isCurrent) {
      playPause(!isPlaying);
    } else {
      void playQueue(tracks, index, queueLabel);
    }
  };

  return (
    <div
      onDoubleClick={handlePlay}
      className={clsx(
        'group grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors sm:grid-cols-[2rem_1fr_10rem_5rem_auto]',
        isCurrent ? 'bg-violet-500/10' : 'hover:bg-white/[0.04]',
      )}
    >
      <div className="flex w-8 items-center justify-center text-zinc-500">
        {showIndex && (
          <>
            <span className={clsx('group-hover:hidden', isCurrent && 'hidden')}>{index + 1}</span>
            <button
              onClick={handlePlay}
              className={clsx('hidden items-center justify-center group-hover:flex', isCurrent && 'flex')}
              aria-label={isThisPlaying ? 'Pause' : 'Play'}
            >
              {isThisPlaying ? (
                <Pause size={15} className="text-violet-400" fill="currentColor" />
              ) : (
                <Play size={15} className={isCurrent ? 'text-violet-400' : 'text-zinc-200'} fill="currentColor" />
              )}
            </button>
          </>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Cover coverKey={track.coverKey} alt={track.album} size={38} />
        <div className="min-w-0">
          <p className={clsx('truncate font-medium', isCurrent ? 'text-violet-300' : 'text-zinc-100')}>{track.title}</p>
          <p className="truncate text-xs text-zinc-500">{track.artist}</p>
        </div>
      </div>

      {showAlbum ? (
        <p className="hidden truncate text-xs text-zinc-500 sm:block">{track.album}</p>
      ) : (
        <div className="hidden sm:block" />
      )}

      <p className="hidden text-right text-xs text-zinc-500 sm:block">{formatDuration(track.duration)}</p>

      <div className="flex items-center gap-1 justify-self-end opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={() => toggleFavorite(track.id)}
          className="rounded-full p-1.5 text-zinc-400 hover:bg-white/5 hover:text-rose-400"
          aria-label="Toggle favorite"
        >
          <Heart size={15} className={track.favorite ? 'fill-rose-500 text-rose-500' : ''} />
        </button>
        <Menu
          trigger={
            <button className="rounded-full p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-200" aria-label="More options">
              <MoreHorizontal size={16} />
            </button>
          }
        >
          <MenuItem icon={<ListPlus size={15} />} onClick={() => addToQueueNext(track)}>
            Play next
          </MenuItem>
          <MenuItem icon={<ListEnd size={15} />} onClick={() => addToQueueEnd(track)}>
            Add to queue
          </MenuItem>
          <MenuLabel>Add to playlist</MenuLabel>
          <div className="max-h-40 overflow-y-auto">
            {playlists.length === 0 && <p className="px-3.5 py-1.5 text-xs text-zinc-500">No playlists yet</p>}
            {playlists.map((p) => (
              <MenuItem key={p.id} onClick={() => addToPlaylist(p.id, track.id)}>
                {p.name}
              </MenuItem>
            ))}
          </div>
          <MenuItem icon={<Plus size={15} />} onClick={() => createPlaylist(track.album).then((p) => addToPlaylist(p.id, track.id))}>
            New playlist…
          </MenuItem>
          {onRemoveFromPlaylist && (
            <MenuItem icon={<Trash2 size={15} />} danger onClick={onRemoveFromPlaylist}>
              Remove from playlist
            </MenuItem>
          )}
          <MenuItem icon={<Trash2 size={15} />} danger onClick={() => removeTrack(track.id)}>
            Delete from library
          </MenuItem>
        </Menu>
      </div>
    </div>
  );
}
