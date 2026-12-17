import { Link } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowRight, BedDouble, Bone, Cookie, Dog, Gamepad2, Sparkles } from 'lucide-react';
import { cn } from '@/src/lib/format';
import { getCategories } from '@/src/services/catalogService';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { SectionLabel } from '@/src/components/ui/SectionLabel';
import type { Category } from '@/src/types/domain';

const categoryIcons: Record<Category['iconName'], typeof Bone> = {
  bone: Bone,
  cookie: Cookie,
  sparkles: Sparkles,
  collar: Dog,
  bed: BedDouble,
  toy: Gamepad2,
};

const cardPastelBg: Record<Category['pastel'], string> = {
  lila: 'bg-lila/75 hover:bg-lila border-lila',
  durazno: 'bg-durazno/80 hover:bg-durazno border-durazno',
  menta: 'bg-menta/80 hover:bg-menta border-menta',
};

const iconAccentClass: Record<Category['pastel'], string> = {
  lila: 'text-primary',
  durazno: 'text-[#C45500]',
  menta: 'text-success',
};

export function CategoriesSection() {
  const categories = getCategories();
  const prefersReduced = useReducedMotion();

  return (
    <section aria-labelledby="cat-heading" className="bg-surface py-16 md:py-20 lg:py-24 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="space-y-3">
            <SectionLabel index="02" label="Categorías" />
            <h2
              id="cat-heading"
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Todo lo que usan en casa, sin relleno.
            </h2>
          </div>
          <Link
            to="/tienda"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Explorar tienda</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:gap-5 md:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, idx) => {
            const Icon = categoryIcons[category.iconName];
            const isWide = category.featuredSpan === 'wide';

            return (
              <m.div
                key={category.id}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={cn(isWide && 'sm:col-span-2 md:col-span-2')}
              >
                <Link
                  to={`/tienda?categoria=${category.slug}`}
                  className={cn(
                    'group flex h-full flex-col justify-between rounded-[26px] border p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]',
                    cardPastelBg[category.pastel],
                  )}
                >
                  {/* Visual superior enmarcado estilo Tubwell */}
                  <div
                    className={cn(
                      'relative overflow-hidden rounded-[20px] border border-surface/75 bg-surface/65',
                      isWide ? 'aspect-[21/9] sm:aspect-[24/10]' : 'aspect-[16/10]',
                    )}
                  >
                    <ImageWithFallback
                      src={category.image}
                      alt={category.name}
                      fallbackLabel={category.name}
                      pastel={category.pastel}
                      variant="product"
                    />
                    <span
                      className={cn(
                        'absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-surface/95 shadow-xs',
                        iconAccentClass[category.pastel],
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Título + flecha circular abajo */}
                  <div className="mt-5 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                          {category.name}
                        </h3>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-ink transition-transform duration-200 group-hover:translate-x-0.5">
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-ink-soft leading-relaxed line-clamp-2">
                        {category.description}
                      </p>
                    </div>
                  </div>
                </Link>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
