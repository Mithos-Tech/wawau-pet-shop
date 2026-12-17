import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { formatSoles } from '@/src/lib/format';
import { getBestSellerProducts } from '@/src/services/catalogService';
import { useCartStore } from '@/src/store/cartStore';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { InteractivePill, Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';
import type { ProductWithVariants } from '@/src/types/domain';

function BestSellerCard({ item }: { item: ProductWithVariants }) {
  const { product, variants } = item;
  const firstAvailableIdx = Math.max(
    0,
    variants.findIndex((v) => v.stock > 0),
  );
  const [selectedIndex, setSelectedIndex] = useState(firstAvailableIdx);
  const addItem = useCartStore((state) => state.addItem);

  const activeVariant = variants[selectedIndex] ?? variants[0];
  if (!activeVariant) return null;

  const isLowStock = activeVariant.stock > 0 && activeVariant.stock <= 5;
  const isSoldOut = activeVariant.stock <= 0;

  return (
    <article className="group flex w-[250px] sm:w-[270px] shrink-0 snap-start flex-col justify-between">
      <div>
        <Link
          to={`/producto/${product.slug}`}
          className="relative block aspect-square overflow-hidden rounded-[22px] border border-border bg-surface shadow-[var(--shadow-soft)] transition-transform duration-300 group-hover:-translate-y-1"
        >
          <ImageWithFallback
            src={product.images[0] ?? ''}
            alt={`${product.name} de ${product.brand}`}
            fallbackLabel={product.name}
            pastel={product.pastel}
            variant="product"
            sizes="(max-width: 640px) 250px, 270px"
          />
          <span className="absolute right-3 top-3 rounded-full bg-surface/95 px-2.5 py-1 font-mono text-xs font-medium text-ink shadow-xs border border-border tabular-nums">
            {formatSoles(activeVariant.priceCents)}
          </span>
          {isSoldOut ? (
            <div className="absolute left-3 top-3">
              <Pill variant="neutral">Agotado</Pill>
            </div>
          ) : isLowStock ? (
            <div className="absolute left-3 top-3">
              <Pill variant="sun">Quedan {activeVariant.stock}</Pill>
            </div>
          ) : null}
        </Link>

        <div className="mt-3.5 space-y-0.5">
          <Link
            to={`/producto/${product.slug}`}
            className="block font-display text-[1.0625rem] font-semibold text-ink hover:text-primary transition-colors truncate"
          >
            {product.name}
          </Link>
          <p className="text-xs text-ink-soft truncate">{product.brand}</p>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label={`Presentaciones de ${product.name}`}>
          {variants.map((variant, idx) => (
            <InteractivePill
              key={variant.id}
              active={idx === selectedIndex}
              onClick={() => setSelectedIndex(idx)}
            >
              {variant.label}
            </InteractivePill>
          ))}
        </div>
      </div>

      <div className="mt-3.5">
        <button
          type="button"
          disabled={isSoldOut}
          onClick={() => addItem(activeVariant.id, 1)}
          aria-label={`Agregar ${product.name} al carrito`}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-ink hover:border-primary hover:bg-primary hover:text-white disabled:opacity-45 disabled:pointer-events-none cursor-pointer transition-colors duration-200"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isSoldOut ? 'Agotado' : 'Agregar'}</span>
        </button>
      </div>
    </article>
  );
}

export function BestSellersSection() {
  const products = getBestSellerProducts();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = direction === 'next' ? 300 : -300;
    el.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="bestsellers-heading" className="bg-base py-16 md:py-20 lg:py-24 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="space-y-3">
            <SectionLabel index="03" label="Más vendidos" />
            <h2
              id="bestsellers-heading"
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              En estantería junto a caja.
            </h2>
            <p className="text-sm sm:text-base text-ink-soft max-w-lg">
              Solo lo que usamos en el salón y recomendamos para su rutina en casa.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => scrollTrack('prev')}
              aria-label="Desplazar productos anteriores"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink hover:border-primary/50 cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('next')}
              aria-label="Desplazar productos siguientes"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink hover:border-primary/50 cursor-pointer transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-5 md:gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {products.map((item) => (
            <BestSellerCard key={item.product.id} item={item} />
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-border pt-5 text-xs text-ink-soft">
          <p className="font-mono">
            Envío el mismo día en distritos cercanos · Gratis desde S/ 150.00
          </p>
          <Link
            to="/tienda"
            className="inline-flex items-center gap-1.5 rounded-full bg-lila/55 px-4 py-2 font-medium text-ink hover:bg-lila transition-colors whitespace-nowrap"
          >
            <span>Explorar tienda</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
