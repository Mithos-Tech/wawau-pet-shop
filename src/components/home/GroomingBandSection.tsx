import { useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, Dog, PawPrint } from 'lucide-react';
import { cn, formatDuration, formatSoles } from '@/src/lib/format';
import { getGroomers, getHomeGroomingServices, getPetSizeOptions } from '@/src/services/groomingService';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { SectionLabel } from '@/src/components/ui/SectionLabel';
import type { PetSize } from '@/src/types/domain';

const TAG_THEMES = [
  {
    bg: 'bg-lila/75 border-lila',
    tilt: 'lg:-rotate-[1.4deg]',
    badgeBg: 'bg-surface/90 text-ink',
  },
  {
    bg: 'bg-durazno/80 border-durazno',
    tilt: 'lg:rotate-[1.2deg]',
    badgeBg: 'bg-surface/90 text-ink',
  },
  {
    bg: 'bg-menta/80 border-menta',
    tilt: 'lg:-rotate-[1deg]',
    badgeBg: 'bg-surface/90 text-ink',
  },
  {
    bg: 'bg-sun/65 border-ink/20',
    tilt: 'lg:rotate-[1.5deg]',
    badgeBg: 'bg-surface/95 text-ink',
  },
] as const;

const SIZE_ICON_SCALES: Record<PetSize, string> = {
  S: 'h-4 w-4',
  M: 'h-5 w-5',
  L: 'h-6 w-6',
  XL: 'h-7 w-7',
};

export function GroomingBandSection() {
  const [selectedSize, setSelectedSize] = useState<PetSize>('M');
  const sizes = getPetSizeOptions();
  const services = getHomeGroomingServices();
  const groomers = getGroomers();
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="grooming-band-heading"
      className="relative overflow-hidden bg-surface py-16 md:py-20 lg:py-24 border-t border-border/70"
    >
      {/* Huellas sutiles en márgenes */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-8 top-20 text-wawau-turquoise/30 -rotate-12 hidden xl:block">
        <PawPrint className="h-32 w-32 fill-current" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -right-6 bottom-28 text-wawau-orange/30 rotate-12 hidden xl:block">
        <PawPrint className="h-24 w-24 fill-current" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        {/* Encabezado centrado estilo Tubwell */}
        <div className="mx-auto max-w-2xl text-center space-y-3 mb-9 sm:mb-10">
          <div className="flex justify-center">
            <SectionLabel index="04" label="Estudio de grooming" />
          </div>
          <h2
            id="grooming-band-heading"
            className="font-display font-semibold text-ink"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Elige su talla y conoce el precio exacto.
          </h2>
          <p className="text-sm sm:text-base text-ink-soft">
            Cada cita incluye baño con agua temperada, secado sin jaulas, corte de uñas y aviso por WhatsApp.
          </p>
        </div>

        {/* Selector visual de tallas */}
        <div
          role="radiogroup"
          aria-label="Seleccionar talla de mascota"
          className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4 gap-3 mb-10 sm:mb-12"
        >
          {sizes.map((option) => {
            const active = selectedSize === option.size;
            return (
              <button
                key={option.size}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedSize(option.size)}
                className={cn(
                  'flex flex-col items-center rounded-[20px] p-3 text-center transition-all duration-200 cursor-pointer border',
                  active
                    ? 'bg-base border-primary ring-2 ring-primary/25 shadow-[var(--shadow-soft)]'
                    : 'bg-base/55 border-border hover:border-primary/40 hover:bg-base',
                )}
              >
                <span
                  className={cn(
                    'mb-2 flex h-12 w-12 items-center justify-center rounded-2xl transition-colors',
                    active ? 'bg-primary text-white' : 'bg-surface text-ink border border-border',
                  )}
                >
                  <Dog className={SIZE_ICON_SCALES[option.size]} aria-hidden="true" />
                </span>
                <span className={cn('text-sm font-semibold', active ? 'text-primary' : 'text-ink')}>
                  {option.label} ({option.size})
                </span>
                <span className="mt-0.5 font-mono text-[0.7rem] text-ink-soft">
                  {option.range}
                </span>
              </button>
            );
          })}
        </div>

        {/* Riel horizontal colgante en escritorio */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-10 right-10 top-0 h-[2px] bg-ink/80"
          />

          <div className="grid gap-5 md:gap-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 lg:pt-6">
            {services.map((service, idx) => {
              const tier = service.tiers[selectedSize];
              const theme = TAG_THEMES[idx % TAG_THEMES.length];

              return (
                <m.div
                  key={service.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.32, delay: idx * 0.05 }}
                  className="relative"
                >
                  {/* Conector colgante desktop */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:flex flex-col items-center absolute -top-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none"
                  >
                    <span className="h-2.5 w-2.5 -mt-1 rounded-full bg-ink" />
                    <span className="h-6 w-[1.5px] bg-ink/40" />
                  </div>

                  <Link
                    to={`/grooming?servicio=${service.slug}&talla=${selectedSize}`}
                    className={cn(
                      'group relative flex h-full flex-col justify-between rounded-[24px] border p-6 pt-8 shadow-[var(--shadow-soft)] transition-all duration-300',
                      'hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)]',
                      theme.bg,
                      theme.tilt,
                    )}
                  >
                    {/* Ojal perforado superior */}
                    <span
                      aria-hidden="true"
                      className="mx-auto mb-4 flex h-4 w-4 items-center justify-center rounded-full border border-ink/25 bg-surface shadow-inner"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-ink-soft">
                        <span>Talla {selectedSize}</span>
                        <span>desde</span>
                      </div>

                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {service.name}
                        </h3>
                      </div>

                      <p className="mt-2 font-display text-4xl font-bold tracking-tight text-ink tabular-nums">
                        {formatSoles(tier.priceCents)}
                      </p>

                      <p className="mt-3 text-sm text-ink/80 leading-relaxed">
                        {service.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-2 border-t border-ink/10 pt-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-medium',
                          theme.badgeBg,
                        )}
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDuration(tier.durationMinutes)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-primary transition-colors">
                        <span>Reservar</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </m.div>
              );
            })}
          </div>
        </div>

        {/* Equipo de 3 groomers */}
        <div className="mt-12 rounded-[24px] border border-border bg-base p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <p className="font-mono text-xs text-ink-soft">Especialistas en salón</p>
              <p className="font-display text-lg font-semibold text-ink">
                Un turno, una sola mano experta de principio a fin.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {groomers.map((groomer) => (
                <div key={groomer.id} className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-border">
                    <ImageWithFallback
                      src={groomer.image}
                      alt={groomer.name}
                      fallbackLabel={groomer.name.split(' ')[0]}
                      pastel={groomer.pastel}
                      variant="team"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{groomer.name}</p>
                    <p className="text-xs text-ink-soft truncate">{groomer.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
