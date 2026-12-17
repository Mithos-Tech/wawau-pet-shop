import type { HTMLAttributes, ReactNode } from 'react';
import type { PastelTone } from '@/src/config/brand';
import { cn } from '@/src/lib/format';

export type CardTone = 'surface' | 'base' | PastelTone;

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  interactive?: boolean;
  children: ReactNode;
}

const toneClasses: Record<CardTone, string> = {
  surface: 'bg-surface border border-border shadow-[var(--shadow-soft)]',
  base: 'bg-base border border-border',
  lila: 'bg-lila/55 border border-lila',
  durazno: 'bg-durazno/60 border border-durazno',
  menta: 'bg-menta/60 border border-menta',
};

export function Card({
  tone = 'surface',
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[24px] p-6',
        toneClasses[tone],
        interactive &&
          'transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
