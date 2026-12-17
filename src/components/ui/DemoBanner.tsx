import { BRAND } from '@/src/config/brand';

export function DemoBanner() {
  return (
    <div
      role="region"
      aria-label="Aviso de demostración"
      className="print:hidden bg-ink text-surface text-center px-4 py-1.5 text-xs font-mono tracking-tight"
    >
      <p className="truncate">{BRAND.demoNotice}</p>
    </div>
  );
}
