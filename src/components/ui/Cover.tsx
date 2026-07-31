import { Music2 } from 'lucide-react';
import { useCoverUrl } from '../../hooks/useCoverUrl';
import clsx from 'clsx';

interface CoverProps {
  coverKey: string | null | undefined;
  alt: string;
  size?: number;
  rounded?: string;
  className?: string;
}

export function Cover({ coverKey, alt, size = 48, rounded = 'rounded-lg', className }: CoverProps) {
  const url = useCoverUrl(coverKey);

  return (
    <div
      className={clsx(
        'flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-900 text-zinc-600 ring-1 ring-white/5',
        rounded,
        className,
      )}
      style={{ width: size, height: size }}
    >
      {url ? (
        <img src={url} alt={alt} width={size} height={size} className="h-full w-full object-cover" draggable={false} />
      ) : (
        <Music2 size={Math.max(14, size * 0.4)} strokeWidth={1.5} />
      )}
    </div>
  );
}
