import { useState } from 'react';
import { Check, Dog, PawPrint } from 'lucide-react';
import { cn } from '@/src/lib/format';
import { getDemoPetProfiles } from '@/src/services/groomingService';
import { Button } from '@/src/components/ui/Button';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

const CHECKLIST_ITEMS = ['Baño tibio', 'Secado sin jaula', 'Uñas', 'Orejas'] as const;

export function PetProfileSection() {
  const pets = getDemoPetProfiles();
  const [activeIndex, setActiveIndex] = useState(0);
  const pet = pets[activeIndex] ?? pets[0];

  return (
    <section
      aria-labelledby="pet-profile-heading"
      className="bg-durazno/35 py-16 md:py-20 lg:py-24 border-t border-border/70"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="grid items-center gap-8 md:gap-10 md:grid-cols-12">
          {/* Columna izquierda */}
          <div className="md:col-span-5 space-y-5">
            <SectionLabel index="06" label="La ficha de tu mascota" />
            <h2
              id="pet-profile-heading"
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Cada engreído tiene su propia ficha.
            </h2>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Desde su primera visita anotamos el largo de tijera que prefieres, cómo responde al secador y cada cuántas semanas suele volver.
            </p>

            {/* Selector visual de mascotas demo */}
            <div>
              <p className="font-mono text-xs text-ink-soft mb-2.5">
                Conoce algunos habituales
              </p>
              <div className="grid grid-cols-4 gap-2.5 max-w-sm">
                {pets.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={selected}
                      className={cn(
                        'flex flex-col items-center rounded-2xl border p-2.5 transition-all cursor-pointer',
                        selected
                          ? 'bg-surface border-primary ring-2 ring-primary/25 shadow-xs'
                          : 'bg-surface/65 border-border hover:bg-surface',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-xl mb-1.5',
                          selected ? 'bg-primary text-white' : 'bg-lila/50 text-ink',
                        )}
                      >
                        <Dog className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-semibold text-ink">{item.name}</span>
                      <span className="text-[0.65rem] font-mono text-ink-soft">
                        Talla {item.size}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1">
              <Button to="/cuenta" variant="secondary">
                Ver ficha en Mi cuenta
              </Button>
            </div>
          </div>

          {/* Columna derecha: tarjeta física tipo índice con pestañas */}
          <div className="md:col-span-7">
            <div className="relative">
              {/* Pestañas superiores estilo archivador */}
              <div
                role="tablist"
                aria-label="Fichas de ejemplo"
                className="flex gap-1.5 pl-4 sm:pl-6 overflow-x-auto"
              >
                {pets.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        'rounded-t-2xl border border-b-0 px-4 py-2 font-mono text-xs font-medium whitespace-nowrap cursor-pointer transition-colors',
                        selected
                          ? 'bg-surface text-ink border-border'
                          : 'bg-surface/50 text-ink-soft border-border/60 hover:bg-surface/80',
                      )}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>

              {/* Cuerpo de ficha rayada */}
              <div className="relative overflow-hidden rounded-[26px] rounded-tl-none sm:rounded-tl-[26px] border border-border bg-surface p-6 sm:p-8 shadow-[var(--shadow-lift)]">
                {/* Sello circular decorativo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 top-5 hidden sm:flex h-16 w-16 rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-menta bg-menta/30 text-center font-mono text-[0.58rem] font-medium leading-tight text-ink/75"
                >
                  <PawPrint className="h-3.5 w-3.5 mb-0.5 text-ink/60" />
                  <span>LUVOX</span>
                  <span>SALÓN</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 pr-0 sm:pr-20">
                  <div>
                    <span className="font-mono text-[0.7rem] tracking-wider text-ink-soft uppercase">
                      Luvox Pet · Ficha de grooming
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                      {pet.name}
                    </h3>
                  </div>
                  <span className="rounded-full bg-lila/65 px-3.5 py-1 font-mono text-xs font-medium text-ink">
                    Cada {pet.frequencyWeeks} semanas
                  </span>
                </div>

                {/* Campos sobre líneas suaves */}
                <dl className="mt-5 divide-y divide-border/70 text-sm sm:text-base">
                  <div className="grid sm:grid-cols-12 gap-1 py-2.5">
                    <dt className="sm:col-span-4 font-mono text-xs text-ink-soft self-center">
                      RAZA Y ESPECIE
                    </dt>
                    <dd className="sm:col-span-8 font-medium text-ink">
                      {pet.breed} ({pet.species})
                    </dd>
                  </div>
                  <div className="grid sm:grid-cols-12 gap-1 py-2.5">
                    <dt className="sm:col-span-4 font-mono text-xs text-ink-soft self-center">
                      TALLA REGISTRADA
                    </dt>
                    <dd className="sm:col-span-8 font-medium text-ink">
                      {pet.sizeLabel}
                    </dd>
                  </div>
                  <div className="grid sm:grid-cols-12 gap-1 py-2.5">
                    <dt className="sm:col-span-4 font-mono text-xs text-ink-soft self-center">
                      MANTO
                    </dt>
                    <dd className="sm:col-span-8 font-medium text-ink">
                      {pet.coatType}
                    </dd>
                  </div>
                  <div className="grid sm:grid-cols-12 gap-1 py-2.5">
                    <dt className="sm:col-span-4 font-mono text-xs text-ink-soft self-center">
                      PREFERENCIA
                    </dt>
                    <dd className="sm:col-span-8 text-primary font-medium">
                      {pet.favoriteNote}
                    </dd>
                  </div>
                  <div className="grid sm:grid-cols-12 gap-1 py-2.5">
                    <dt className="sm:col-span-4 font-mono text-xs text-ink-soft self-center">
                      ÚLTIMA VISITA
                    </dt>
                    <dd className="sm:col-span-8 text-ink-soft text-sm">
                      {pet.lastVisit}
                    </dd>
                  </div>
                </dl>

                {/* Checklist inferior */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="font-mono text-[0.7rem] text-ink-soft">
                    ÚLTIMO CHECKLIST:
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {CHECKLIST_ITEMS.map((step) => (
                      <span
                        key={step}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink"
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded border border-primary bg-primary/10 text-primary">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span>{step}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
