import { PawPrint, Star } from 'lucide-react';
import { cn } from '@/src/lib/format';
import { getReviews } from '@/src/services/contentService';
import { Marquee } from '@/src/components/ui/Marquee';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

const AVATAR_TONES = ['bg-lila', 'bg-durazno', 'bg-menta'] as const;

export function ReviewsMarqueeSection() {
  const reviews = getReviews();

  return (
    <section
      aria-labelledby="reviews-heading"
      className="relative overflow-hidden bg-base py-16 sm:py-24 border-t border-border/70"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-3 mb-10">
          <div className="flex justify-center">
            <SectionLabel index="09" label="Reseñas" />
          </div>
          <h2
            id="reviews-heading"
            className="font-display font-semibold text-ink"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Pegadas en nuestra pared.
          </h2>
          <p className="text-sm sm:text-base text-ink-soft">
            Lo que nos escriben las familias en Lima al recoger a su engreído · pasa el cursor para pausar.
          </p>
        </div>

        {/* Contenedor estilo tablero / refri pastel */}
        <div className="relative rounded-[32px] border border-border bg-gradient-to-b from-[#EDE9FE] via-[#E8E2FC] to-[#E3DCFA] p-4 sm:p-8 shadow-[var(--shadow-soft)]">
          {/* Detalles suaves de huellas en esquinas */}
          <div aria-hidden="true" className="pointer-events-none absolute -left-3 -top-3 text-lila">
            <PawPrint className="h-12 w-12 fill-current -rotate-12" />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-3 -bottom-3 text-menta">
            <PawPrint className="h-12 w-12 fill-current rotate-12" />
          </div>

          <Marquee
            fadeFromClass="from-[#EAE4FC]"
            ariaLabel="Reseñas de clientes de Luvox Pet"
          >
            {reviews.map((review, idx) => (
              <article
                key={review.id}
                className={cn(
                  'w-[275px] sm:w-[320px] shrink-0 flex flex-col justify-between rounded-[22px] border border-border bg-surface p-5 sm:p-6 shadow-[var(--shadow-soft)] transition-transform duration-300 hover:rotate-0',
                  idx % 2 === 0 ? 'lg:-rotate-[1deg]' : 'lg:rotate-[1deg]',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold text-ink',
                          AVATAR_TONES[idx % AVATAR_TONES.length],
                        )}
                      >
                        {review.author.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">
                          {review.author}
                        </p>
                        <p className="text-xs text-ink-soft truncate">
                          {review.district} · {review.petName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0" aria-label="5 de 5 estrellas">
                      {Array.from({ length: review.rating }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className="h-3.5 w-3.5 fill-sun text-sun"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-ink leading-relaxed">
                    “{review.quote}”
                  </p>
                </div>

                <p className="mt-4 border-t border-border pt-3 font-mono text-[0.7rem] text-ink-soft truncate">
                  {review.petType} · {review.serviceOrProduct}
                </p>
              </article>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
