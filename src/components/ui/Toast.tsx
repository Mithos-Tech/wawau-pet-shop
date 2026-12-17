import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/src/lib/format';
import { useToastStore } from '@/src/store/toastStore';

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-20 sm:bottom-6 left-1/2 sm:left-6 z-50 flex -translate-x-1/2 sm:translate-x-0 flex-col gap-2 w-[calc(100%-2rem)] sm:w-auto sm:max-w-sm"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <m.div
            key={toast.id}
            role="status"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'pointer-events-auto flex items-center justify-between gap-3 rounded-full px-4 py-3 text-sm font-medium shadow-[var(--shadow-lift)] border',
              toast.variant === 'success'
                ? 'bg-ink text-surface border-ink'
                : 'bg-surface text-ink border-border',
            )}
          >
            <span className="flex items-center gap-2.5">
              {toast.variant === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-menta shrink-0" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              )}
              <span>{toast.message}</span>
            </span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Cerrar aviso"
              className="rounded-full p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
