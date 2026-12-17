import { m, useReducedMotion } from 'framer-motion';
import { PawPrint } from 'lucide-react';
import { getWorkflowSteps } from '@/src/services/groomingService';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export function HowItWorksSection() {
  const steps = getWorkflowSteps();
  const prefersReduced = useReducedMotion();

  return (
    <section aria-labelledby="workflow-heading" className="bg-base py-16 md:py-20 lg:py-24 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="space-y-3 max-w-2xl">
            <SectionLabel index="05" label="Cómo funciona" />
            <h2
              id="workflow-heading"
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Una cita completa, de inicio a fin.
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 self-start md:self-end rounded-full bg-durazno/60 px-4 py-1.5 font-mono text-xs font-medium text-ink">
            Ejemplo · Baño + corte talla M
          </span>
        </div>

        <div aria-hidden="true" className="hidden sm:flex items-center gap-3 mb-8">
          <div className="relative h-2 flex-1 rounded-full bg-border overflow-hidden">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-primary/65 via-primary to-primary" />
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lila text-ink border border-border">
            <PawPrint className="h-4 w-4" />
          </span>
        </div>

        <div className="relative grid gap-6 md:gap-8 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 border-l-2 border-primary/30 pl-5 sm:border-l-0 sm:pl-0">
          {steps.map((item, idx) => (
            <m.div
              key={item.step}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.32, delay: idx * 0.06 }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="sm:hidden absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-primary bg-surface"
              />

              <div className="flex items-center justify-between gap-2 pb-2">
                <span className="font-mono text-xs font-medium text-primary">
                  Paso {item.step}
                </span>
              </div>

              <p className="font-display text-2xl md:text-[1.75rem] lg:text-3xl font-semibold text-ink tabular-nums">
                {item.time}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">
                {item.description}
              </p>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
