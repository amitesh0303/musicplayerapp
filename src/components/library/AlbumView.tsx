import { ChevronLeft, Play } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { usePlayerStore } from '../../store/playerStore';
import { Cover } from '../ui/Cover';
import { TrackList } from './TrackList';
import { formatCount, formatTotalDuration } from '../../lib/format';

export function AlbumView({ albumKey }: { albumKey: string }) {
  const albums = useLibraryStore((s) => s.getAlbums());
  const setRoute = useLibraryStore((s) => s.setRoute);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const album = albums.find((a) => a.key === albumKey);

  if (!album) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <button onClick={() => setRoute({ type: 'albums' })} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
          <ChevronLeft size={16} /> Back to Albums
        </button>
        <p className="mt-6 text-sm text-zinc-500">This album is no longer available.</p>
      </div>
    );
  }

  const totalDuration = album.tracks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <button onClick={() => setRoute({ type: 'albums' })} className="mb-5 flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
        <ChevronLeft size={16} /> Back to Albums
      </button>

      <div className="mb-6 flex items-end gap-5">
        <Cover coverKey={album.coverKey} alt={album.album} size={160} rounded="rounded-xl" className="shadow-2xl shadow-black/50" />
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Album</span>
          <h1 className="text-3xl font-bold tracking-tight text-white">{album.album}</h1>
          <p className="text-sm text-zinc-400">
            {album.albumArtist} {album.year ? `· ${album.year}` : ''} · {formatCount(album.tracks.length, 'song')} ·{' '}
            {formatTotalDuration(totalDuration)}
          </p>
          <button
            onClick={() => playQueue(album.tracks, 0, album.album)}
            className="mt-2 flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-950/40 transition-opacity hover:opacity-90"
          >
            <Play size={15} fill="currentColor" />
            Play album
          </button>
        </div>
      </div>

      <TrackList tracks={album.tracks} queueLabel={album.album} showAlbum={false} />
    </div>
  );
}
