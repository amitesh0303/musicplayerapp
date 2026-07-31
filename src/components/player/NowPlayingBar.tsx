import { useState } from 'react';
import {
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import clsx from 'clsx';
import { usePlayerStore } from '../../store/playerStore';
import { useLibraryStore } from '../../store/libraryStore';
import { Cover } from '../ui/Cover';
import { Seekbar } from './Seekbar';
import { formatDuration } from '../../lib/format';
import { QueuePanel } from './QueuePanel';

export function NowPlayingBar() {
  const track = usePlayerStore((s) => s.currentTrack());
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const queue = usePlayerStore((s) => s.queue);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const previous = usePlayerStore((s) => s.previous);
  const seek = usePlayerStore((s) => s.seek);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);

  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);

  const [queueOpen, setQueueOpen] = useState(false);

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const RepeatIcon = repeat === 'one' ? Repeat1 : Repeat;

  return (
    <div className="relative flex h-[84px] shrink-0 items-center gap-4 border-t border-white/5 bg-zinc-950/90 px-4 backdrop-blur-md">
      {/* Now playing info */}
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:w-64 sm:flex-none">
        {track ? (
          <>
            <Cover coverKey={track.coverKey} alt={track.album} size={54} rounded="rounded-lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{track.title}</p>
              <p className="truncate text-xs text-zinc-500">{track.artist}</p>
            </div>
            <button
              onClick={() => toggleFavorite(track.id)}
              className="ml-1 shrink-0 rounded-full p-1.5 text-zinc-500 hover:bg-white/5 hover:text-rose-400"
              aria-label="Toggle favorite"
            >
              <Heart size={16} className={track.favorite ? 'fill-rose-500 text-rose-500' : ''} />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3 text-zinc-600">
            <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-lg bg-white/[0.03] ring-1 ring-white/5" />
            <p className="text-sm">Nothing playing</p>
          </div>
        )}
      </div>

      {/* Transport controls */}
      <div className="flex flex-1 flex-col items-center gap-1.5 sm:max-w-xl">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleShuffle}
            className={clsx('rounded-full p-1.5 transition-colors hover:text-white', shuffle ? 'text-violet-400' : 'text-zinc-500')}
            aria-label="Shuffle"
            title="Shuffle"
          >
            <Shuffle size={16} />
          </button>
          <button
            onClick={previous}
            disabled={!track}
            className="rounded-full p-1.5 text-zinc-300 transition-colors hover:text-white disabled:opacity-30"
            aria-label="Previous"
          >
            <SkipBack size={19} fill="currentColor" />
          </button>
          <button
            onClick={togglePlay}
            disabled={!track}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" className="ml-0.5" />}
          </button>
          <button
            onClick={next}
            disabled={!track}
            className="rounded-full p-1.5 text-zinc-300 transition-colors hover:text-white disabled:opacity-30"
            aria-label="Next"
          >
            <SkipForward size={19} fill="currentColor" />
          </button>
          <button
            onClick={cycleRepeat}
            className={clsx('rounded-full p-1.5 transition-colors hover:text-white', repeat !== 'off' ? 'text-violet-400' : 'text-zinc-500')}
            aria-label="Repeat"
            title={`Repeat: ${repeat}`}
          >
            <RepeatIcon size={16} />
          </button>
        </div>
        <div className="flex w-full items-center gap-2.5">
          <span className="w-10 shrink-0 text-right text-[11px] tabular-nums text-zinc-500">{formatDuration(currentTime)}</span>
          <Seekbar value={currentTime} max={duration} onChange={seek} />
          <span className="w-10 shrink-0 text-[11px] tabular-nums text-zinc-500">{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Secondary controls */}
      <div className="hidden flex-1 items-center justify-end gap-3 sm:flex sm:w-56 sm:flex-none">
        <button
          onClick={() => setQueueOpen((v) => !v)}
          className={clsx('rounded-full p-1.5 transition-colors hover:text-white', queueOpen ? 'text-violet-400' : 'text-zinc-500')}
          aria-label="Queue"
          title="Queue"
        >
          <ListMusic size={17} />
          {queue.length > 0 && <span className="ml-0.5 text-[10px] align-top">{queue.length}</span>}
        </button>
        <button onClick={toggleMute} className="rounded-full p-1.5 text-zinc-500 transition-colors hover:text-white" aria-label="Mute">
          <VolumeIcon size={17} />
        </button>
        <Seekbar
          value={muted ? 0 : volume}
          max={1}
          onChange={setVolume}
          className="w-24"
          thumbSize={10}
        />
      </div>

      {queueOpen && <QueuePanel onClose={() => setQueueOpen(false)} />}
    </div>
  );
}
