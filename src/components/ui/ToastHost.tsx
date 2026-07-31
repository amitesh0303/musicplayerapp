import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';
import clsx from 'clsx';

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-24 right-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.kind];
        return (
          <div
            key={toast.id}
            className={clsx(
              'pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm shadow-lg backdrop-blur-md animate-toast-in',
              toast.kind === 'success' && 'border-emerald-500/30 bg-emerald-950/80 text-emerald-100',
              toast.kind === 'error' && 'border-red-500/30 bg-red-950/80 text-red-100',
              toast.kind === 'info' && 'border-zinc-700 bg-zinc-900/90 text-zinc-100',
            )}
            onClick={() => dismiss(toast.id)}
            role="status"
          >
            <Icon size={17} className="mt-0.5 shrink-0" />
            <span className="leading-snug">{toast.text}</span>
          </div>
        );
      })}
    </div>
  );
}
