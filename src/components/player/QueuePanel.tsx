import { X, GripVertical, Play } from 'lucide-react';
import clsx from 'clsx';
import { usePlayerStore } from '../../store/playerStore';
import { Cover } from '../ui/Cover';
import { formatDuration } from '../../lib/format';

export function QueuePanel({ onClose }: { onClose: () => void }) {
  const queue = usePlayerStore((s) => s.queue);
  const currentIndex = usePlayerStore((s) => s.currentIndex);
  const queueLabel = usePlayerStore((s) => s.queueLabel);
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
  const playQueue = usePlayerStore((s) => s.playQueue);

  return (
    <div className="absolute bottom-full right-4 mb-3 flex max-h-[60vh] w-80 flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 shadow-2xl backdrop-blur-md animate-menu-in">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">Up Next</h3>
          {queueLabel && <p className="text-xs text-zinc-500">from {queueLabel}</p>}
        </div>
        <button onClick={onClose} className="rounded-full p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200" aria-label="Close queue">
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-1">
        {queue.length === 0 && <p className="px-4 py-6 text-center text-sm text-zinc-500">Queue is empty.</p>}
        {queue.map((track, index) => (
          <div
            key={`${track.id}-${index}`}
            className={clsx(
              'group flex items-center gap-2.5 px-3 py-2 text-sm',
              index === currentIndex ? 'bg-violet-500/10' : 'hover:bg-white/[0.04]',
            )}
          >
            <GripVertical size={14} className="shrink-0 text-zinc-600" />
            <button
              onClick={() => playQueue(queue, index, queueLabel ?? undefined)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <Cover coverKey={track.coverKey} alt={track.album} size={32} />
              <div className="min-w-0 flex-1">
                <p className={clsx('truncate text-sm', index === currentIndex ? 'text-violet-300' : 'text-zinc-200')}>{track.title}</p>
                <p className="truncate text-xs text-zinc-500">{track.artist}</p>
              </div>
              {index === currentIndex && <Play size={12} className="shrink-0 text-violet-400" fill="currentColor" />}
            </button>
            <span className="shrink-0 text-xs text-zinc-500">{formatDuration(track.duration)}</span>
            <button
              onClick={() => removeFromQueue(track.id)}
              className="shrink-0 rounded-full p-1 text-zinc-500 opacity-0 transition-opacity hover:bg-white/5 hover:text-zinc-200 group-hover:opacity-100"
              aria-label="Remove from queue"
            >
              <X size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
