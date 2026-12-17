import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BellRing, ChevronRight, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { cn, formatSoles } from '@/src/lib/format';
import { catalogService } from '@/src/services/catalogService';
import { useCartStore } from '@/src/store/cartStore';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

type DetailTab = 'description' | 'usage' | 'delivery';

const SPECIES_LABELS: Record<'dog' | 'cat' | 'small', string> = {
  dog: 'Perros',
  cat: 'Gatos',
  small: 'Mascotas pequeñas',
};

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const addItem = useCartStore((state) => state.addItem);

  const entry = slug ? catalogService.getProductBySlug(slug) : undefined;
  const categories = catalogService.getCategories();

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [restockOptIn, setRestockOptIn] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');

  useEffect(() => {
    setActiveImgIdx(0);
    setQty(1);
    setRestockOptIn(false);
    setActiveTab('description');
    if (entry) {
      const firstAvailable = entry.variants.find((v) => v.stock > 0) ?? entry.variants[0];
      setSelectedVariantId(firstAvailable?.id ?? '');
    }
  }, [slug, entry?.product.id]);

  if (!entry) {
    return (
      <section className="bg-base py-20 sm:py-28">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <Card tone="lila" className="mx-auto max-w-xl p-8 sm:p-12 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex justify-center">
              <SectionLabel index="404" label="Producto no encontrado" />
            </div>
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              No encontramos este producto.
            </h1>
            <p className="text-sm sm:text-base text-ink-soft">
              Es posible que el enlace haya cambiado o que la presentación ya no esté disponible.
            </p>
            <div className="pt-2">
              <Button to="/tienda" size="lg">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Volver a la tienda</span>
              </Button>
            </div>
          </Card>
        </div>
      </section>
    );
  }

  const { product, variants } = entry;
  const category = categories.find((c) => c.id === product.categoryId);
  const activeVariant = variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const maxQty = activeVariant ? Math.min(activeVariant.stock, 20) : 0;
  const isSoldOut = !activeVariant || activeVariant.stock <= 0;
  const images = product.images.length > 0 ? product.images : [''];
  const related = catalogService.getRelatedProducts(product.id, 4);

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
    const nextVariant = variants.find((v) => v.id === variantId);
    if (nextVariant) {
      setQty((prev) => Math.max(1, Math.min(prev, Math.max(1, nextVariant.stock))));
    }
  };

  return (
    <section className="bg-base pt-8 pb-28 md:py-14 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        {/* Migas de pan */}
        <nav aria-label="Migas de pan" className="mb-6 sm:mb-8 flex flex-wrap items-center gap-1.5 text-xs font-mono text-ink-soft">
          <Link to="/" className="hover:text-ink">
            Inicio
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link to="/tienda" className="hover:text-ink">
            Tienda
          </Link>
          {category ? (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link to={`/tienda?categoria=${category.slug}`} className="hover:text-ink">
                {category.name}
              </Link>
            </>
          ) : null}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-ink truncate max-w-[22ch]">{product.name}</span>
        </nav>

        {/* Bloque principal PDP */}
        <div className="grid gap-8 md:gap-10 md:grid-cols-12 items-start">
          {/* Galería */}
          <div className="md:col-span-6 space-y-3">
            {/* Móvil: carrusel deslizable; Tablet/Desktop: imagen con zoom suave */}
            <div className="md:hidden flex gap-3 overflow-x-auto snap-x snap-mandatory rounded-[24px]">
              {images.map((src, idx) => (
                <div
                  key={`${src}-${idx}`}
                  className="w-full shrink-0 snap-center aspect-[4/3] overflow-hidden rounded-[24px] border border-border bg-surface"
                >
                  <ImageWithFallback
                    src={src}
                    alt={`${product.name} vista ${idx + 1}`}
                    fallbackLabel={product.name}
                    pastel={product.pastel}
                    variant="product"
                    priority={idx === 0}
                    sizes="100vw"
                  />
                </div>
              ))}
            </div>

            <div className="hidden md:block aspect-[4/3] overflow-hidden rounded-[28px] border border-border bg-surface shadow-[var(--shadow-soft)] group">
              <ImageWithFallback
                src={images[activeImgIdx] ?? ''}
                alt={`${product.name} de ${product.brand}`}
                fallbackLabel={product.name}
                pastel={product.pastel}
                variant="product"
                priority
                sizes="(max-width: 1024px) 50vw, 560px"
                imgClassName="transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-105"
              />
            </div>

            {images.length > 1 ? (
              <div className="hidden md:flex gap-3">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`Ver imagen ${idx + 1}`}
                    className={cn(
                      'h-20 w-24 overflow-hidden rounded-2xl border cursor-pointer transition-all',
                      idx === activeImgIdx
                        ? 'border-primary ring-2 ring-primary/25'
                        : 'border-border opacity-75 hover:opacity-100',
                    )}
                  >
                    <ImageWithFallback
                      src={src}
                      alt={`${product.name} miniatura ${idx + 1}`}
                      fallbackLabel={`${idx + 1}`}
                      pastel={product.pastel}
                      variant="product"
                      sizes="96px"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Módulo de compra */}
          <div className="md:col-span-6 space-y-6">
            <div className="space-y-2">
              <p className="font-mono text-xs text-ink-soft">
                {product.brand} · {product.species.map((s) => SPECIES_LABELS[s]).join(' / ')}
              </p>
              <h1
                className="font-display font-semibold text-ink leading-[1.08]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                {product.name}
              </h1>
            </div>

            {activeVariant ? (
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-3xl sm:text-4xl font-semibold text-ink tabular-nums">
                  {formatSoles(activeVariant.priceCents)}
                </span>
                {activeVariant.compareAtCents ? (
                  <span className="font-mono text-base text-ink-soft line-through tabular-nums">
                    {formatSoles(activeVariant.compareAtCents)}
                  </span>
                ) : null}
                {isSoldOut ? (
                  <Pill variant="neutral">Agotado</Pill>
                ) : activeVariant.stock <= 5 ? (
                  <Pill variant="sun">Quedan {activeVariant.stock}</Pill>
                ) : (
                  <span className="font-mono text-xs text-success">Disponible</span>
                )}
              </div>
            ) : null}

            {/* Selector de presentaciones */}
            <div className="space-y-2.5">
              <p className="font-mono text-xs text-ink-soft">Presentación</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Presentaciones disponibles">
                {variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  const disabled = variant.stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={disabled}
                      onClick={() => handleVariantSelect(variant.id)}
                      className={cn(
                        'min-h-[44px] rounded-full border px-4 py-2 font-mono text-xs font-medium transition-colors cursor-pointer',
                        disabled
                          ? 'border-border/60 bg-base/50 text-ink-soft/45 line-through cursor-not-allowed'
                          : selected
                            ? 'border-ink bg-ink text-surface'
                            : 'border-border bg-surface text-ink hover:border-primary/50',
                      )}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cantidad + Botón Agregar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-border bg-surface">
                <button
                  type="button"
                  disabled={isSoldOut || qty <= 1}
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Disminuir cantidad"
                  className="inline-flex h-12 w-12 items-center justify-center text-ink hover:text-primary disabled:opacity-35 cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[2.25rem] text-center font-mono text-sm font-medium tabular-nums">
                  {isSoldOut ? 0 : qty}
                </span>
                <button
                  type="button"
                  disabled={isSoldOut || qty >= maxQty}
                  onClick={() => setQty((prev) => Math.min(maxQty, prev + 1))}
                  aria-label="Aumentar cantidad"
                  className="inline-flex h-12 w-12 items-center justify-center text-ink hover:text-primary disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Button
                size="lg"
                disabled={isSoldOut || !activeVariant}
                onClick={() => activeVariant && addItem(activeVariant.id, qty)}
                className="flex-1 sm:flex-initial min-w-[210px]"
              >
                {isSoldOut ? 'Presentación agotada' : 'Agregar al carrito'}
              </Button>
            </div>

            {/* Interruptor de reposición programada (si aplica) */}
            {activeVariant?.restockDays ? (
              <div className="rounded-[20px] border border-border bg-menta/35 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <BellRing className="mt-0.5 h-4 w-4 text-ink shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Reposición programada: te avisamos por WhatsApp cuando se te acabe
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-ink-soft">
                        Preferencia informativa en demo · aprox. cada {activeVariant.restockDays} días
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={restockOptIn}
                    aria-label="Activar preferencia de reposición programada"
                    onClick={() => setRestockOptIn((v) => !v)}
                    className={cn(
                      'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer',
                      restockOptIn ? 'border-primary bg-primary' : 'border-border bg-surface',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-5 w-5 rounded-full transition-transform',
                        restockOptIn ? 'translate-x-6 bg-white' : 'translate-x-1 bg-ink/40',
                      )}
                    />
                  </button>
                </div>
              </div>
            ) : null}

            {/* Pestañas accesibles */}
            <div className="rounded-[24px] border border-border bg-surface p-5 sm:p-6">
              <div
                role="tablist"
                aria-label="Información del producto"
                className="flex gap-2 border-b border-border pb-3 overflow-x-auto"
              >
                {(
                  [
                    { id: 'description', label: 'Descripción' },
                    { id: 'usage', label: 'Cómo usar' },
                    { id: 'delivery', label: 'Entrega y cambios' },
                  ] as const
                ).map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'min-h-[40px] rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors',
                        selected
                          ? 'bg-ink text-surface'
                          : 'text-ink-soft hover:bg-base hover:text-ink',
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
                className="pt-4 text-sm sm:text-base text-ink-soft leading-relaxed"
              >
                {activeTab === 'description' ? (
                  <div className="space-y-3">
                    <p>{product.description}</p>
                    {product.specialties.length > 0 ? (
                      <p className="font-mono text-xs text-ink">
                        Características: {product.specialties.join(' · ')}
                      </p>
                    ) : null}
                  </div>
                ) : activeTab === 'usage' ? (
                  <p>
                    {product.usageGuide ??
                      'Revisar la etiqueta del empaque y conservar en un lugar fresco alejado del sol directo.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-ink font-medium">
                      <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>Delivery en 18 distritos de Lima (S/ 8.00 – S/ 13.00)</span>
                    </p>
                    <p>
                      Envío gratis en pedidos desde S/ 150.00. Cambios de talla o accesorios sin uso dentro de los 7 días calendario.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Productos relacionados */}
        {related.length > 0 ? (
          <div className="mt-16 sm:mt-20 border-t border-border pt-12">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink mb-6">
              También te puede interesar
            </h2>
            <div className="grid gap-4 sm:gap-5 grid-cols-2 md:grid-cols-4">
              {related.map(({ product: relProduct, variants: relVariants }) => {
                const minVariant =
                  relVariants.reduce(
                    (min, v) => (v.priceCents < min.priceCents ? v : min),
                    relVariants[0],
                  ) ?? relVariants[0];
                if (!minVariant) return null;
                return (
                  <Link
                    key={relProduct.id}
                    to={`/producto/${relProduct.slug}`}
                    className="group rounded-[20px] border border-border bg-surface p-3.5 shadow-[var(--shadow-soft)] transition-transform duration-300 [@media(hover:hover)]:hover:-translate-y-1"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border/60">
                      <ImageWithFallback
                        src={relProduct.images[0] ?? ''}
                        alt={relProduct.name}
                        fallbackLabel={relProduct.name}
                        pastel={relProduct.pastel}
                        variant="product"
                        sizes="(max-width: 767px) 46vw, 260px"
                      />
                    </div>
                    <p className="mt-3 font-mono text-[0.7rem] text-ink-soft truncate">
                      {relProduct.brand}
                    </p>
                    <p className="font-display text-base font-semibold text-ink group-hover:text-primary truncate">
                      {relProduct.name}
                    </p>
                    <p className="mt-1 font-mono text-xs font-medium text-ink tabular-nums">
                      desde {formatSoles(minVariant.priceCents)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* Barra inferior pegajosa solo en móvil */}
      {activeVariant ? (
        <div className="fixed inset-x-0 bottom-0 z-30 flex md:hidden items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur-md">
          <div>
            <p className="font-mono text-[0.7rem] text-ink-soft">{activeVariant.label}</p>
            <p className="font-display text-xl font-semibold text-ink tabular-nums">
              {formatSoles(activeVariant.priceCents)}
            </p>
          </div>
          <Button
            disabled={isSoldOut}
            onClick={() => addItem(activeVariant.id, qty)}
          >
            {isSoldOut ? 'Agotado' : 'Agregar'}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
