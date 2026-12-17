import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/format';
import type { FaqItem } from '@/src/types/domain';

interface AccordionProps {
  items: FaqItem[];
  defaultOpenId?: string;
  className?: string;
}

export function Accordion({ items, defaultOpenId, className }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);
  const prefersReduced = useReducedMotion();

  return (
    <div className={cn('divide-y divide-border rounded-[24px] bg-surface border border-border', className)}>
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        const panelId = `accordion-panel-${item.id}`;
        const buttonId = `accordion-trigger-${item.id}`;

        return (
          <div key={item.id} className="px-6 sm:px-8">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 py-5 sm:py-6 text-left cursor-pointer group"
              >
                <span className="flex items-baseline gap-3 sm:gap-4">
                  <span className="font-mono text-xs text-ink-soft shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-sans text-base sm:text-lg font-medium text-ink group-hover:text-primary transition-colors">
                    {item.question}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-base text-ink transition-transform duration-200',
                    isOpen && 'rotate-180 bg-primary text-white border-primary',
                  )}
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <m.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-6 pl-0 sm:pl-9 text-sm sm:text-base text-ink-soft leading-relaxed max-w-2xl">
                    {item.answer}
                  </p>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
