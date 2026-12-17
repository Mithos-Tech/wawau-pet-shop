import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/src/lib/format';

interface PillProps {
  children: ReactNode;
  variant?: 'neutral' | 'primary' | 'sun' | 'lila' | 'durazno' | 'menta';
  className?: string;
}

const variantStyles: Record<NonNullable<PillProps['variant']>, string> = {
  neutral: 'bg-base text-ink border border-border',
  primary: 'bg-primary text-white border border-primary',
  sun: 'bg-sun/25 text-ink border border-sun/60',
  lila: 'bg-lila/70 text-ink border border-lila',
  durazno: 'bg-durazno/80 text-ink border border-durazno',
  menta: 'bg-menta/80 text-ink border border-menta',
};

export function Pill({ children, variant = 'neutral', className }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-medium leading-none whitespace-nowrap shrink-0',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

interface InteractivePillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

export function InteractivePill({
  active = false,
  children,
  className,
  ...props
}: InteractivePillProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex items-center justify-center rounded-full px-3 py-1.5 font-mono text-xs font-medium leading-none whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200',
        active
          ? 'bg-ink text-surface border border-ink'
          : 'bg-base text-ink-soft border border-border hover:border-primary/40 hover:text-ink',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
