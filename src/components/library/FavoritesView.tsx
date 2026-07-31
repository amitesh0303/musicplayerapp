import { Heart } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { TrackList } from './TrackList';
import { EmptyState } from './EmptyState';
import { formatCount } from '../../lib/format';

export function FavoritesView() {
  const tracks = useLibraryStore((s) => s.tracks.filter((t) => t.favorite));

  if (tracks.length === 0) {
    return (
      <EmptyState
        icon={<Heart size={28} strokeWidth={1.5} />}
        title="No favorites yet"
        description="Tap the heart icon on any song to save it here for quick access."
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-white">Favorites</h1>
      <p className="mb-4 text-sm text-zinc-500">{formatCount(tracks.length, 'song')}</p>
      <TrackList tracks={tracks} queueLabel="Favorites" />
    </div>
  );
}
