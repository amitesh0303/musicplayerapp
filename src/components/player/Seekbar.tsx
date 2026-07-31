import { useRef, useState } from 'react';
import clsx from 'clsx';

interface SeekbarProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  className?: string;
  trackClassName?: string;
  thumbSize?: number;
}

export function Seekbar({ value, max, onChange, className, trackClassName, thumbSize = 12 }: SeekbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragValue, setDragValue] = useState<number | null>(null);
  const [hovering, setHovering] = useState(false);

  const safeMax = max > 0 ? max : 1;
  const displayValue = dragValue ?? value;
  const percent = Math.min(100, Math.max(0, (displayValue / safeMax) * 100));

  const valueFromEvent = (clientX: number) => {
    const el = ref.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return ratio * safeMax;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragValue(valueFromEvent(e.clientX));
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragValue === null) return;
    setDragValue(valueFromEvent(e.clientX));
  };
  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragValue !== null) {
      onChange(dragValue);
      setDragValue(null);
    }
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={ref}
      className={clsx('group relative flex h-4 w-full cursor-pointer items-center', className)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div className={clsx('h-1 w-full overflow-hidden rounded-full bg-white/10', trackClassName)}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div
        className="absolute rounded-full bg-white shadow transition-opacity"
        style={{
          left: `calc(${percent}% - ${thumbSize / 2}px)`,
          width: thumbSize,
          height: thumbSize,
          opacity: hovering || dragValue !== null ? 1 : 0,
        }}
      />
    </div>
  );
}
