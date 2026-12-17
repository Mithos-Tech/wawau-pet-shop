import { useRef, useState } from 'react';
import { m, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MoveHorizontal, PawPrint, Sparkles, Truck } from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { Button } from '@/src/components/ui/Button';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { SectionLabel } from '@/src/components/ui/SectionLabel';
import { HeroVideo } from '@/src/components/home/HeroVideo';

export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [showAfterHeadline, setShowAfterHeadline] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const revealRightPercent = useTransform(scrollYProgress, [0.06, 0.88], [100, 0]);
  const clipPath = useTransform(revealRightPercent, (right) => `inset(0 ${right}% 0 0)`);
  const dividerLeft = useTransform(revealRightPercent, (right) => `${100 - right}%`);
  const barScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);
  const progressText = useTransform(scrollYProgress, (latest) => `${Math.round(latest * 100)}%`);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = latest >= 0.48;
    setShowAfterHeadline((prev) => (prev === next ? prev : next));
  });

  if (prefersReduced) {
    return (
      <section aria-label="Transformación de grooming" className="relative overflow-hidden bg-base py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="flex justify-center">
            <SectionLabel index="01" label="Del desorden al brillo" />
          </div>
          <h1 className="sr-only">
            Del desorden al brillo: llegó hecho un lío, sale como nuevo
          </h1>
          <p
            aria-hidden="true"
            className="mx-auto max-w-3xl font-display font-semibold text-ink leading-[1.02]"
            style={{ fontSize: 'var(--text-hero)' }}
          >
            Sale como nuevo.
          </p>
          <p className="mx-auto max-w-lg text-base sm:text-lg text-ink-soft leading-relaxed">
            Grooming sin jaulas, a un turno por mascota, y pet shop con entrega el mismo día en Lima.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button to="/grooming" size="lg">
              Reservar baño
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button to="/tienda" variant="outline" size="lg">
              Ver tienda
            </Button>
          </div>
          <div className="mx-auto max-w-4xl pt-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[28px] border border-border shadow-[var(--shadow-lift)]">
              <ImageWithFallback
                src="/img/hero/after.jpg"
                alt="Mascota recién peinada después de su baño en Luvox Pet"
                variant="hero-after"
                pastel="lila"
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="Del desorden al brillo"
      className="relative h-[250svh] bg-base"
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[580px] flex-col justify-center overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -left-8 top-12 text-lila/45 rotate-[-18deg] hidden md:block">
          <PawPrint className="h-32 w-32 fill-current" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -right-6 bottom-16 text-durazno/55 rotate-[22deg] hidden md:block">
          <PawPrint className="h-28 w-28 fill-current" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6 md:px-8 py-3 sm:py-5">
          <div className="mx-auto max-w-3xl text-center space-y-3 sm:space-y-4">
            <div className="flex items-center justify-center gap-3">
              <SectionLabel index="01" label="Del desorden al brillo" />
              <m.span className="font-mono text-xs text-ink-soft tabular-nums">
                {progressText}
              </m.span>
            </div>

            <div
              aria-hidden="true"
              className="mx-auto h-1.5 w-44 sm:w-56 overflow-hidden rounded-full bg-border"
            >
              <m.div
                style={{ scaleX: barScaleX, transformOrigin: 'left center' }}
                className="h-full w-full rounded-full bg-primary"
              />
            </div>

            <h1 className="sr-only">
              Del desorden al brillo: llegó hecho un lío, sale como nuevo
            </h1>

            <div className="relative min-h-[3.2rem] sm:min-h-[4.2rem] md:min-h-[4.6rem] lg:min-h-[5.2rem] flex items-center justify-center">
              <m.p
                aria-hidden="true"
                animate={{
                  opacity: showAfterHeadline ? 0 : 1,
                  y: showAfterHeadline ? -10 : 0,
                }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-semibold text-ink leading-[1.02] tracking-tight"
                style={{ fontSize: 'clamp(2.25rem, 5.4vw, 4.5rem)' }}
              >
                Llegó hecho un lío.
              </m.p>

              <m.p
                aria-hidden="true"
                animate={{
                  opacity: showAfterHeadline ? 1 : 0,
                  y: showAfterHeadline ? 0 : 10,
                }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 flex items-center justify-center font-display font-semibold text-ink leading-[1.02] tracking-tight"
                style={{ fontSize: 'clamp(2.25rem, 5.4vw, 4.5rem)' }}
              >
                Sale como nuevo.
              </m.p>
            </div>

            <p className="mx-auto max-w-xl text-sm sm:text-base md:text-[1.0625rem] lg:text-lg text-ink-soft leading-relaxed">
              Grooming tranquilo sin jaulas y tienda curada para perros y gatos en Lima. Desliza hacia abajo para revelar el cambio.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
              <Button to="/grooming" size="md">
                Reservar baño
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/tienda" variant="outline" size="md">
                Ver tienda
              </Button>
            </div>
          </div>

          <div className="relative mx-auto mt-5 sm:mt-6 max-w-4xl">
            <div className="relative h-[clamp(235px,38svh,410px)] w-full overflow-hidden rounded-[26px] sm:rounded-[30px] border border-border bg-surface shadow-[var(--shadow-lift)]">
              <div className="absolute inset-0">
                <ImageWithFallback
                  src="/img/hero/before.jpg"
                  alt="Mascota antes de su baño en Luvox Pet, con pelaje despeinado"
                  variant="hero-before"
                  pastel="durazno"
                  sizes="(max-width: 1024px) 100vw, 896px"
                  priority
                />
              </div>

              <m.div
                style={{ clipPath }}
                className="absolute inset-0 will-change-[clip-path]"
              >
                {BRAND.hasHeroVideo ? (
                  <HeroVideo className="h-full w-full object-cover" />
                ) : null}
                <ImageWithFallback
                  src="/img/hero/after.jpg"
                  alt="La misma mascota después de su sesión de grooming, con pelaje suave y peinado"
                  variant="hero-after"
                  pastel="lila"
                  sizes="(max-width: 1024px) 100vw, 896px"
                  priority
                />
              </m.div>

              <m.div
                aria-hidden="true"
                style={{ left: dividerLeft }}
                className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2 flex items-center"
              >
                <div className="h-full w-[2px] bg-ink/85 shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink shadow-[var(--shadow-lift)]">
                  <MoveHorizontal className="h-4 w-4" />
                </div>
              </m.div>

              <m.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 z-30 inline-flex items-center gap-2 rounded-full border border-border bg-surface/95 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[0.72rem] sm:text-xs font-mono font-medium text-ink shadow-[var(--shadow-soft)] backdrop-blur-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>Baño desde S/ 45</span>
              </m.div>

              <m.div
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="pointer-events-none absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 z-30 inline-flex items-center gap-2 rounded-full border border-border bg-surface/95 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[0.72rem] sm:text-xs font-mono font-medium text-ink shadow-[var(--shadow-soft)] backdrop-blur-sm"
              >
                <Truck className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>Entrega en Lima</span>
              </m.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
