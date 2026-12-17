import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { STORE_SETTINGS } from '@/src/data/districts';
import { formatSoles } from '@/src/lib/format';
import { catalogService } from '@/src/services/catalogService';
import { useCartStore } from '@/src/store/cartStore';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const summary = catalogService.calculateTotals(items);
  const freeThreshold = STORE_SETTINGS.freeShippingThresholdCents;
  const progressRatio = Math.min(100, Math.round((summary.subtotalCents / freeThreshold) * 100));

  return (
    <section className="bg-base py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="space-y-3">
            <SectionLabel index="04" label="Carrito" />
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Tu carrito de compras.
            </h1>
          </div>
          {summary.lines.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="self-start sm:self-end text-xs font-mono text-ink-soft hover:text-error underline underline-offset-4 cursor-pointer"
            >
              Vaciar carrito
            </button>
          ) : null}
        </div>

        {summary.lines.length === 0 ? (
          <Card tone="lila" className="mx-auto max-w-xl p-8 sm:p-12 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Todavía no agregaste productos
            </h2>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Revisa nuestro catálogo de alimentos, snacks, higiene y accesorios con entrega en Lima.
            </p>
            <div className="pt-2">
              <Button to="/tienda" size="lg">
                Explorar tienda
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-8 md:grid-cols-12 items-start">
            {/* Líneas del carrito */}
            <div className="md:col-span-7 lg:col-span-8 space-y-4">
              {/* Progreso envío gratis */}
              <div className="rounded-[20px] border border-border bg-surface p-4 sm:p-5">
                <div className="flex items-center gap-2.5 text-sm text-ink">
                  <Truck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  {summary.freeShippingRemainingCents === 0 ? (
                    <span className="font-medium text-success">
                      ¡Alcanzaste el monto mínimo! Tu envío en Lima va gratis.
                    </span>
                  ) : (
                    <span>
                      Te faltan{' '}
                      <strong className="font-semibold tabular-nums">
                        {formatSoles(summary.freeShippingRemainingCents)}
                      </strong>{' '}
                      para acceder a envío gratis desde {formatSoles(freeThreshold)}.
                    </span>
                  )}
                </div>
                <div aria-hidden="true" className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${progressRatio / 100})` }}
                  />
                </div>
              </div>

              <ul className="space-y-4">
                {summary.lines.map((line) => (
                  <li
                    key={line.variantId}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-[24px] border border-border bg-surface p-4 sm:p-5 shadow-[var(--shadow-soft)]"
                  >
                    <Link
                      to={`/producto/${line.slug}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border/70"
                    >
                      <ImageWithFallback
                        src={line.image}
                        alt={line.productName}
                        fallbackLabel={line.productName}
                        pastel={line.pastel}
                        variant="product"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-xs text-ink-soft">{line.brand}</p>
                      <Link
                        to={`/producto/${line.slug}`}
                        className="block font-display text-lg font-semibold text-ink hover:text-primary"
                      >
                        {line.productName}
                      </Link>
                      <p className="mt-0.5 font-mono text-xs text-ink-soft">
                        {line.variantLabel} · {formatSoles(line.unitPriceCents)} c/u · Stock: {line.stock}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="inline-flex items-center rounded-full border border-border bg-base">
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.variantId, line.qty - 1)}
                          aria-label={`Disminuir cantidad de ${line.productName}`}
                          className="inline-flex h-11 w-11 items-center justify-center text-ink hover:text-primary cursor-pointer"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[2rem] text-center font-mono text-sm font-medium tabular-nums">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          disabled={line.qty >= Math.min(line.stock, 20)}
                          onClick={() => updateQuantity(line.variantId, line.qty + 1)}
                          aria-label={`Aumentar cantidad de ${line.productName}`}
                          className="inline-flex h-11 w-11 items-center justify-center text-ink hover:text-primary disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right min-w-[5.5rem]">
                        <p className="font-display text-lg font-semibold text-ink tabular-nums">
                          {formatSoles(line.lineTotalCents)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(line.variantId)}
                        aria-label={`Eliminar ${line.productName}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-base hover:text-error cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resumen pegajoso */}
            <div className="md:col-span-5 lg:col-span-4 md:sticky md:top-24">
              <Card className="space-y-5 p-6 sm:p-7">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Resumen del pedido
                </h2>

                <dl className="space-y-3 border-y border-border py-4 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-soft">Subtotal</dt>
                    <dd className="font-semibold text-ink tabular-nums">
                      {formatSoles(summary.subtotalCents)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-soft">Envío en Lima</dt>
                    <dd className="font-mono text-xs text-ink-soft">
                      {summary.freeShippingRemainingCents === 0 ? 'Gratis' : 'Por calcular según distrito'}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink">Total estimado</span>
                  <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                    {formatSoles(summary.subtotalCents)}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <Button to="/checkout" size="lg" className="w-full">
                    Ir a pagar
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button to="/tienda" variant="outline" className="w-full">
                    Seguir viendo productos
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
