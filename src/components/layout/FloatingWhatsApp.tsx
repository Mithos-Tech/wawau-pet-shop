import { MessageCircle } from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { useToastStore } from '@/src/store/toastStore';

export function FloatingWhatsApp() {
  const showToast = useToastStore((state) => state.showToast);

  return (
    <button
      type="button"
      onClick={() => showToast(BRAND.demoContactToast, 'info')}
      aria-label="WhatsApp de demostración (deshabilitado)"
      className="print:hidden fixed bottom-5 right-5 z-40 inline-flex h-13 items-center gap-2.5 rounded-full bg-ink px-4 text-surface shadow-[var(--shadow-lift)] border border-white/10 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">
        WhatsApp
      </span>
    </button>
  );
}
