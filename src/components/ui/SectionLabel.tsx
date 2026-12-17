import { cn } from '@/src/lib/format';

interface SectionLabelProps {
  index: string;
  label?: string;
  className?: string;
}

export function SectionLabel({ index, label, className }: SectionLabelProps) {
  return (
    <div className={cn('inline-flex items-center gap-3 font-mono text-xs tracking-wide text-ink-soft', className)}>
      <span className="text-ink font-medium">[ {index} ]</span>
      {label ? <span>{label}</span> : null}
    </div>
  );
}
