import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { cn, formatSoles } from '@/src/lib/format';
import { useFocusTrap } from '@/src/lib/useFocusTrap';
import { catalogService } from '@/src/services/catalogService';
import { useCartStore } from '@/src/store/cartStore';
import { Button } from '@/src/components/ui/Button';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';
import type { LifeStageCode, ProductWithVariants, SpeciesCode } from '@/src/types/domain';

const SPECIES_OPTIONS: { value: SpeciesCode; label: string }[] = [
  { value: 'dog', label: 'Perro' },
  { value: 'cat', label: 'Gato' },
  { value: 'small', label: 'Pequeños' },
];

const LIFESTAGE_OPTIONS: { value: LifeStageCode; label: string }[] = [
  { value: 'puppy_kitten', label: 'Cachorro / Gatito' },
  { value: 'adult', label: 'Adulto' },
  { value: 'senior', label: 'Senior' },
  { value: 'all', label: 'Todas las edades' },
];

const SPECIALTY_OPTIONS = ['sin cereales', 'ligero', 'piel sensible'] as const;

const PRICE_RANGES = [
  { value: 'all', label: 'Todos los precios' },
  { value: 'under_50', label: 'Hasta S/ 50.00' },
  { value: '50_100', label: 'S/ 50.00 – S/ 100.00' },
  { value: 'over_100', label: 'Más de S/ 100.00' },
] as const;

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevancia' },
  { value: 'featured', label: 'Destacados' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
] as const;

const PAGE_SIZE = 12;

function ShopProductCard({ item }: { item: ProductWithVariants }) {
  const { product, variants } = item;
  const addItem = useCartStore((state) => state.addItem);

  const totalStock = variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  const firstAvailable = variants.find((v) => v.stock > 0);
  const displayVariant =
    variants.reduce((min, v) => (v.priceCents < min.priceCents ? v : min), variants[0]) ??
    variants[0];

  if (!displayVariant) return null;

  const isLowStock = totalStock > 0 && totalStock <= 5;
  const isSoldOut = totalStock === 0 || !firstAvailable;

  return (
    <article className="group flex flex-col justify-between rounded-[22px] border border-border bg-surface p-3.5 sm:p-4 shadow-[var(--shadow-soft)] transition-transform duration-300 [@media(hover:hover)]:hover:-translate-y-1">
      <div>
        <Link
          to={`/producto/${product.slug}`}
          className="relative block aspect-[4/3] overflow-hidden rounded-[16px] border border-border/60 bg-base"
        >
          <ImageWithFallback
            src={product.images[0] ?? ''}
            alt={`${product.name} de ${product.brand}`}
            fallbackLabel={product.name}
            pastel={product.pastel}
            variant="product"
            sizes="(max-width: 767px) 46vw, (max-width: 1023px) 30vw, 240px"
          />
          {isSoldOut ? (
            <div className="absolute left-2.5 top-2.5">
              <Pill variant="neutral">Agotado</Pill>
            </div>
          ) : isLowStock ? (
            <div className="absolute left-2.5 top-2.5">
              <Pill variant="sun">Quedan {totalStock}</Pill>
            </div>
          ) : null}
        </Link>

        <div className="mt-3 space-y-1">
          <p className="font-mono text-[0.7rem] text-ink-soft truncate">{product.brand}</p>
          <Link
            to={`/producto/${product.slug}`}
            className="block font-display text-base sm:text-lg font-semibold text-ink hover:text-primary transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>
        </div>

        {/* Mini píldoras de presentación */}
        <div className="mt-2.5 flex flex-wrap gap-1">
          {variants.slice(0, 3).map((variant) => (
            <span
              key={variant.id}
              className={cn(
                'rounded-full border px-2 py-0.5 font-mono text-[0.65rem] leading-tight',
                variant.stock > 0
                  ? 'border-border bg-base text-ink-soft'
                  : 'border-border/50 bg-base/40 text-ink-soft/50 line-through',
              )}
            >
              {variant.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-border pt-3">
        <div>
          <span className="block font-mono text-[0.65rem] text-ink-soft">
            {variants.length > 1 ? 'desde' : 'precio'}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-semibold text-ink tabular-nums">
              {formatSoles(displayVariant.priceCents)}
            </span>
            {displayVariant.compareAtCents ? (
              <span className="font-mono text-xs text-ink-soft line-through tabular-nums">
                {formatSoles(displayVariant.compareAtCents)}
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          disabled={isSoldOut}
          onClick={() => firstAvailable && addItem(firstAvailable.id, 1)}
          aria-label={`Agregar ${product.name} al carrito`}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-primary px-3.5 py-2 text-xs font-medium text-white hover:bg-primary-hover disabled:bg-border disabled:text-ink-soft disabled:pointer-events-none cursor-pointer transition-colors"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isSoldOut ? 'Agotado' : 'Agregar'}</span>
        </button>
      </div>
    </article>
  );
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [isFiltering, setIsFiltering] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useFocusTrap(drawerRef, mobileFiltersOpen, () => setMobileFiltersOpen(false));

  const categories = catalogService.getCategories();
  const allProducts = catalogService.listProducts();

  const query = searchParams.get('q') ?? '';
  const speciesFilter = searchParams.get('especie') as SpeciesCode | null;
  const lifeStageFilter = searchParams.get('etapa') as LifeStageCode | null;
  const categorySlug = searchParams.get('categoria') ?? '';
  const specialtyParam = searchParams.get('especialidad') ?? '';
  const selectedSpecialties = specialtyParam ? specialtyParam.split(',').filter(Boolean) : [];
  const priceRange = searchParams.get('precio') ?? 'all';
  const sortBy = searchParams.get('orden') ?? 'relevance';

  const [searchDraft, setSearchDraft] = useState(query);
  useEffect(() => {
    setSearchDraft(query);
  }, [query]);

  // Breve estado de carga visual al cambiar filtros
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
    setIsFiltering(true);
    const id = window.setTimeout(() => setIsFiltering(false), 120);
    return () => window.clearTimeout(id);
  }, [query, speciesFilter, lifeStageFilter, categorySlug, specialtyParam, priceRange, sortBy]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'relevance') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const toggleSpecialty = (spec: string) => {
    const set = new Set(selectedSpecialties);
    if (set.has(spec)) {
      set.delete(spec);
    } else {
      set.add(spec);
    }
    const serialized = Array.from(set).join(',');
    updateParam('especialidad', serialized || null);
  };

  const clearAllFilters = () => {
    setSearchDraft('');
    setSearchParams({}, { replace: true });
  };

  const activeFilterCount =
    (query ? 1 : 0) +
    (speciesFilter ? 1 : 0) +
    (lifeStageFilter ? 1 : 0) +
    (categorySlug ? 1 : 0) +
    selectedSpecialties.length +
    (priceRange !== 'all' ? 1 : 0);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchedCat = categories.find((c) => c.slug === categorySlug);

    const list = allProducts.filter(({ product, variants }) => {
      if (normalizedQuery) {
        const haystack = [
          product.name,
          product.brand,
          product.description,
          ...product.specialties,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      if (speciesFilter && !product.species.includes(speciesFilter)) {
        return false;
      }

      if (lifeStageFilter && product.lifeStage !== lifeStageFilter) {
        return false;
      }

      if (matchedCat && product.categoryId !== matchedCat.id) {
        return false;
      }

      if (
        selectedSpecialties.length > 0 &&
        !selectedSpecialties.every((spec) => product.specialties.includes(spec))
      ) {
        return false;
      }

      const minPrice = Math.min(...variants.map((v) => v.priceCents));
      if (priceRange === 'under_50' && minPrice > 5000) return false;
      if (priceRange === '50_100' && (minPrice < 5000 || minPrice > 10000)) return false;
      if (priceRange === 'over_100' && minPrice <= 10000) return false;

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort(
        (a, b) =>
          Math.min(...a.variants.map((v) => v.priceCents)) -
          Math.min(...b.variants.map((v) => v.priceCents)),
      );
    } else if (sortBy === 'price_desc') {
      sorted.sort(
        (a, b) =>
          Math.min(...b.variants.map((v) => v.priceCents)) -
          Math.min(...a.variants.map((v) => v.priceCents)),
      );
    } else if (sortBy === 'featured') {
      sorted.sort((a, b) => Number(b.product.isFeatured) - Number(a.product.isFeatured));
    }

    return sorted;
  }, [
    allProducts,
    categories,
    categorySlug,
    lifeStageFilter,
    priceRange,
    query,
    selectedSpecialties,
    sortBy,
    speciesFilter,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleLimit);
  const hasMore = visibleLimit < filteredProducts.length;

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Especie */}
      <div>
        <h3 className="font-mono text-xs text-ink-soft mb-2.5">Especie</h3>
        <div className="flex flex-wrap gap-2">
          {SPECIES_OPTIONS.map((opt) => {
            const active = speciesFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateParam('especie', active ? null : opt.value)}
                className={cn(
                  'min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors',
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-base text-ink hover:border-primary/45',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Categoría */}
      <div>
        <h3 className="font-mono text-xs text-ink-soft mb-2.5">Tipo de producto</h3>
        <div className="space-y-1.5">
          {categories.map((cat) => {
            const active = categorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateParam('categoria', active ? null : cat.slug)}
                className={cn(
                  'flex w-full min-h-[40px] items-center justify-between rounded-xl px-3 py-2 text-left text-sm cursor-pointer transition-colors',
                  active
                    ? 'bg-lila/65 font-semibold text-ink'
                    : 'text-ink-soft hover:bg-base hover:text-ink',
                )}
              >
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Etapa de vida */}
      <div>
        <h3 className="font-mono text-xs text-ink-soft mb-2.5">Etapa de vida</h3>
        <div className="flex flex-wrap gap-2">
          {LIFESTAGE_OPTIONS.map((opt) => {
            const active = lifeStageFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateParam('etapa', active ? null : opt.value)}
                className={cn(
                  'min-h-[40px] rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors',
                  active
                    ? 'border-ink bg-ink text-surface'
                    : 'border-border bg-base text-ink-soft hover:text-ink',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Especialidad */}
      <div>
        <h3 className="font-mono text-xs text-ink-soft mb-2.5">Especialidad</h3>
        <div className="flex flex-wrap gap-2">
          {SPECIALTY_OPTIONS.map((spec) => {
            const active = selectedSpecialties.includes(spec);
            return (
              <button
                key={spec}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSpecialty(spec)}
                className={cn(
                  'min-h-[40px] rounded-full border px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors',
                  active
                    ? 'border-primary bg-lila/70 text-ink'
                    : 'border-border bg-base text-ink-soft hover:text-ink',
                )}
              >
                {spec}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rango de precio */}
      <div>
        <h3 className="font-mono text-xs text-ink-soft mb-2.5">Rango de precio</h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = priceRange === range.value;
            return (
              <button
                key={range.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateParam('precio', range.value)}
                className={cn(
                  'flex w-full min-h-[40px] items-center rounded-xl px-3 py-2 text-left text-sm cursor-pointer transition-colors',
                  active
                    ? 'bg-durazno/70 font-semibold text-ink'
                    : 'text-ink-soft hover:bg-base hover:text-ink',
                )}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeFilterCount > 0 ? (
        <Button variant="outline" size="sm" onClick={clearAllFilters} className="w-full">
          Limpiar filtros
        </Button>
      ) : null}
    </div>
  );

  return (
    <section className="bg-base py-10 sm:py-14 md:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        {/* Cabecera */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8 mb-8">
          <div className="space-y-3">
            <SectionLabel index="02" label="Tienda" />
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Pet shop seleccionado para Lima.
            </h1>
            <p className="text-sm sm:text-base text-ink-soft max-w-xl">
              Alimento, snacks, higiene y descanso con stock real de demostración. Envío gratis desde S/ 150.00.
            </p>
          </div>

          {/* Buscador */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParam('q', searchDraft.trim() || null);
            }}
            className="relative w-full md:w-80"
          >
            <label htmlFor="shop-search" className="sr-only">
              Buscar productos
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
              aria-hidden="true"
            />
            <input
              id="shop-search"
              type="search"
              value={searchDraft}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                updateParam('q', e.target.value.trim() || null);
              }}
              placeholder="Buscar croquetas, shampoo..."
              className="h-11 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-ink-soft/70 focus:border-primary focus:outline-none"
            />
          </form>
        </div>

        {/* Barra superior de resultados + botón Filtros (móvil/tablet) + Ordenar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex lg:hidden min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-ink shadow-xs cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Filtros</span>
              {activeFilterCount > 0 ? (
                <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-xs text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            <p className="font-mono text-xs text-ink-soft tabular-nums" aria-live="polite">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'resultado' : 'resultados'}
            </p>

            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-primary hover:underline underline-offset-4 cursor-pointer"
              >
                Limpiar filtros
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="font-mono text-xs text-ink-soft">
              Ordenar:
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => updateParam('orden', e.target.value)}
              className="h-11 rounded-full border border-border bg-surface px-4 text-sm text-ink focus:border-primary focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Layout principal: sidebar desktop + rejilla */}
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside
            aria-label="Filtros de tienda"
            className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 rounded-[24px] border border-border bg-surface p-5 shadow-[var(--shadow-soft)]"
          >
            {filterPanelContent}
          </aside>

          <div className="lg:col-span-9">
            {isFiltering ? (
              <div
                aria-busy="true"
                aria-label="Cargando productos"
                className="grid gap-4 sm:gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"
              >
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-72 rounded-[22px] border border-border bg-surface/80 p-4 animate-pulse"
                  >
                    <div className="aspect-[4/3] rounded-2xl bg-border/60" />
                    <div className="mt-4 h-3 w-1/3 rounded bg-border/60" />
                    <div className="mt-2 h-5 w-3/4 rounded bg-border/60" />
                  </div>
                ))}
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="rounded-[28px] border border-border bg-surface p-10 sm:p-14 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lila/50 text-ink">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  No encontramos productos con esos filtros
                </h2>
                <p className="mx-auto max-w-md text-sm text-ink-soft">
                  Prueba quitando alguna especialidad o cambiando el rango de precio para ver todo el catálogo disponible.
                </p>
                <div className="pt-2">
                  <Button onClick={clearAllFilters}>Limpiar filtros</Button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:gap-5 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {visibleProducts.map((item) => (
                    <ShopProductCard key={item.product.id} item={item} />
                  ))}
                </div>

                {hasMore ? (
                  <div className="mt-10 flex justify-center">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                    >
                      Cargar más ({filteredProducts.length - visibleProducts.length} restantes)
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Panel de filtros accesible para móvil y tablet */}
      <AnimatePresence>
        {mobileFiltersOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <m.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileFiltersOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            />
            <m.div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Filtros de tienda"
              tabIndex={-1}
              initial={prefersReduced ? { opacity: 1 } : { x: '-100%' }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full max-w-sm flex-col bg-surface border-r border-border shadow-[var(--shadow-lift)]"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Filtros
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Cerrar filtros"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-base text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterPanelContent}</div>
              <div className="border-t border-border p-4">
                <Button onClick={() => setMobileFiltersOpen(false)} className="w-full">
                  Ver {filteredProducts.length} resultados
                </Button>
              </div>
            </m.div>
          </div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
