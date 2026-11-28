import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: 'cyan' | 'emerald' | 'amber';
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      className="pointer-events-none fixed top-20 right-4 sm:right-6 z-[80] flex w-full max-w-xs flex-col gap-2.5"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const borderAccent =
            toast.tone === 'emerald'
              ? 'border-emerald-400/35'
              : toast.tone === 'amber'
                ? 'border-amber-400/35'
                : 'border-cyan-400/35';
          const iconColor =
            toast.tone === 'emerald'
              ? 'text-emerald-300'
              : toast.tone === 'amber'
                ? 'text-amber-300'
                : 'text-cyan-300';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto space-panel-elevated flex items-start gap-3 rounded-xl px-4 py-3 ${borderAccent}`}
            >
              {toast.tone === 'emerald' ? (
                <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              ) : (
                <Info className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-slate-100">
                  {toast.title}
                </p>
                {toast.detail && (
                  <p className="mt-0.5 text-xs text-slate-400">{toast.detail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
