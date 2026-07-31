import { Search } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { TrackList } from './TrackList';
import { EmptyState } from './EmptyState';
import { formatCount } from '../../lib/format';

export function SearchView({ query }: { query: string }) {
  const tracks = useLibraryStore((s) => s.tracks);

  const q = query.trim().toLowerCase();
  const results = tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q),
  );

  if (results.length === 0) {
    return (
      <EmptyState
        icon={<Search size={28} strokeWidth={1.5} />}
        title={`No results for "${query}"`}
        description="Try a different search term, or check that the song has been imported."
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-white">Search results</h1>
      <p className="mb-4 text-sm text-zinc-500">{formatCount(results.length, 'match', 'matches')} for "{query}"</p>
      <TrackList tracks={results} queueLabel={`Search: ${query}`} />
    </div>
  );
}
