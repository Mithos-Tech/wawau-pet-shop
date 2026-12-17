import type { ReactNode } from 'react';
import { cn } from '@/src/lib/format';

interface MarqueeProps {
  children: ReactNode[];
  className?: string;
  fadeFromClass?: string;
  ariaLabel?: string;
}

export function Marquee({
  children,
  className,
  fadeFromClass = 'from-base',
  ariaLabel = 'Carrusel continuo',
}: MarqueeProps) {
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={cn('marquee-wrapper relative overflow-hidden py-3', className)}
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-16 bg-gradient-to-r to-transparent',
          fadeFromClass,
        )}
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-16 bg-gradient-to-l to-transparent',
          fadeFromClass,
        )}
      />
      <div className="animate-marquee flex w-max gap-5 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center">
        <div className="flex shrink-0 gap-5">{children}</div>
        <div className="flex shrink-0 gap-5 motion-reduce:hidden" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
