import { Music, Upload } from 'lucide-react';
import { useRef } from 'react';
import { useLibraryStore } from '../../store/libraryStore';
import { TrackList } from './TrackList';
import { EmptyState } from './EmptyState';
import { formatCount, formatTotalDuration } from '../../lib/format';

export function SongsView() {
  const tracks = useLibraryStore((s) => s.tracks);
  const importFiles = useLibraryStore((s) => s.importFiles);
  const inputRef = useRef<HTMLInputElement>(null);

  if (tracks.length === 0) {
    return (
      <EmptyState
        icon={<Music size={28} strokeWidth={1.5} />}
        title="Your library is empty"
        description="Add local audio files (MP3, FLAC, WAV, OGG, M4A) to start building your offline collection. Nothing leaves this device."
        action={
          <>
            <input
              ref={inputRef}
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) void importFiles(Array.from(e.target.files));
                e.target.value = '';
              }}
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="mt-2 flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-950/40 transition-opacity hover:opacity-90"
            >
              <Upload size={15} />
              Add songs
            </button>
          </>
        }
      />
    );
  }

  const totalDuration = tracks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-white">All Songs</h1>
        <p className="text-sm text-zinc-500">
          {formatCount(tracks.length, 'song')} · {formatTotalDuration(totalDuration)}
        </p>
      </div>
      <TrackList tracks={tracks} queueLabel="All Songs" />
    </div>
  );
}
