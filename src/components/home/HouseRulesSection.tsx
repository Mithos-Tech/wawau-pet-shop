import { PawPrint } from 'lucide-react';
import { getGroomers, getHouseRules } from '@/src/services/groomingService';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export function HouseRulesSection() {
  const rules = getHouseRules();
  const groomers = getGroomers();

  return (
    <section aria-labelledby="rules-heading" className="bg-base py-16 md:py-20 lg:py-24 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="grid items-center gap-8 md:gap-10 md:grid-cols-12">
          {/* Hoja de reglas inclinada estilo nota de pared */}
          <div className="md:col-span-7">
            <div className="relative rounded-[24px] border border-border bg-surface p-7 sm:p-10 shadow-[var(--shadow-lift)] lg:-rotate-[1deg] transition-transform duration-300 hover:rotate-0">
              {/* Chinche / pin amarillo */}
              <span
                aria-hidden="true"
                className="absolute right-6 top-6 flex h-5 w-5 items-center justify-center rounded-full bg-sun shadow-sm ring-2 ring-ink/10"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
              </span>

              <div className="space-y-2 border-b border-border pb-5">
                <SectionLabel index="07" label="Reglas de la casa" />
                <h2
                  id="rules-heading"
                  className="font-display font-semibold text-ink"
                  style={{ fontSize: 'var(--text-h2)' }}
                >
                  Nuestras reglas del salón.
                </h2>
              </div>

              <div className="mt-6 divide-y divide-border/80">
                {rules.map((rule) => (
                  <div key={rule.number} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-medium text-primary shrink-0">
                        {rule.number}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {rule.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-soft leading-relaxed">
                          {rule.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Firmas del equipo y sello */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                <div>
                  <p className="font-mono text-[0.7rem] text-ink-soft">
                    Firmado por cada groomer del equipo:
                  </p>
                  <p className="mt-1 font-display italic text-base font-medium text-primary">
                    {groomers.map((g) => g.name.split(' ')[0]).join(' · ')}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-primary/40 text-primary"
                >
                  <PawPrint className="h-5 w-5" />
                </span>
              </div>
            </div>
          </div>

          {/* Nota lateral + polaroid */}
          <div className="md:col-span-5 space-y-6">
            <p className="text-base sm:text-lg text-ink-soft leading-relaxed max-w-md">
              Colgadas en la pared del estudio desde el primer día. Cada persona nueva que se suma al equipo las lee en su primer turno y firma abajo.
            </p>

            <div className="mx-auto max-w-xs lg:mx-0 rounded-[20px] border border-border bg-surface p-3.5 pb-5 shadow-[var(--shadow-soft)] lg:rotate-[2deg] transition-transform duration-300 hover:rotate-0">
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border/60">
                <ImageWithFallback
                  src="/img/team/estudio-salon.jpg"
                  alt="Ambiente tranquilo del salón Luvox Pet con secado manual"
                  fallbackLabel="Secado suave · Sin jaulas"
                  pastel="menta"
                  variant="team"
                />
              </div>
              <p className="mt-3 text-center font-display italic text-sm text-primary">
                La calma de Milo · 15 min, cero apuros
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
