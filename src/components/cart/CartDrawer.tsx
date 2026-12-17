import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { STORE_SETTINGS } from '@/src/data/districts';
import { formatSoles } from '@/src/lib/format';
import { useFocusTrap } from '@/src/lib/useFocusTrap';
import { catalogService } from '@/src/services/catalogService';
import { useCartStore } from '@/src/store/cartStore';
import { Button } from '@/src/components/ui/Button';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';

export function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const drawerOpen = useCartStore((state) => state.drawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useFocusTrap(panelRef, drawerOpen, closeDrawer);

  const summary = catalogService.calculateTotals(items);
  const freeThreshold = STORE_SETTINGS.freeShippingThresholdCents;
  const progressRatio = Math.min(100, Math.round((summary.subtotalCents / freeThreshold) * 100));

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Fondo oscuro */}
          <m.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            aria-hidden="true"
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
          />

          {/* Panel lateral */}
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Carrito de compras"
            tabIndex={-1}
            initial={prefersReduced ? { opacity: 1 } : { x: '100%' }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-base text-ink shadow-[var(--shadow-lift)] border-l border-border"
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-ink">
                  Tu carrito
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Cerrar carrito"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-base text-ink hover:border-primary cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Barra hacia envío gratis */}
            <div className="border-b border-border bg-surface/80 px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-ink">
                <Truck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                {summary.lines.length === 0 ? (
                  <span>Envío gratis desde {formatSoles(freeThreshold)}.</span>
                ) : summary.freeShippingRemainingCents === 0 ? (
                  <span className="font-medium text-success">
                    ¡Genial! Tu pedido califica para envío gratis en Lima.
                  </span>
                ) : (
                  <span>
                    Te faltan{' '}
                    <strong className="font-semibold tabular-nums">
                      {formatSoles(summary.freeShippingRemainingCents)}
                    </strong>{' '}
                    para envío gratis.
                  </span>
                )}
              </div>
              <div
                aria-hidden="true"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border"
              >
                <div
                  className="h-full rounded-full bg-primary transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${progressRatio / 100})` }}
                />
              </div>
            </div>

            {/* Lista de líneas */}
            <div className="flex-1 overflow-y-auto px-5 py-5" aria-live="polite">
              {summary.lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lila/50 text-ink">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-xl font-semibold text-ink">
                      Tu carrito está vacío
                    </p>
                    <p className="text-sm text-ink-soft max-w-xs">
                      Explora alimentos, snacks y accesorios pensados para su rutina diaria.
                    </p>
                  </div>
                  <Button to="/tienda" onClick={closeDrawer}>
                    Ir a la tienda
                  </Button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {summary.lines.map((line) => (
                    <li
                      key={line.variantId}
                      className="flex gap-3.5 rounded-[20px] border border-border bg-surface p-3.5"
                    >
                      <Link
                        to={`/producto/${line.slug}`}
                        onClick={closeDrawer}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border/70"
                      >
                        <ImageWithFallback
                          src={line.image}
                          alt={line.productName}
                          fallbackLabel={line.productName}
                          pastel={line.pastel}
                          variant="product"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/producto/${line.slug}`}
                              onClick={closeDrawer}
                              className="block text-sm font-semibold text-ink hover:text-primary truncate"
                            >
                              {line.productName}
                            </Link>
                            <p className="font-mono text-xs text-ink-soft">
                              {line.variantLabel} · {formatSoles(line.unitPriceCents)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(line.variantId)}
                            aria-label={`Quitar ${line.productName} (${line.variantLabel})`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-base hover:text-error cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-full border border-border bg-base">
                            <button
                              type="button"
                              onClick={() => updateQuantity(line.variantId, line.qty - 1)}
                              aria-label={`Disminuir cantidad de ${line.productName}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-ink hover:text-primary cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[1.75rem] text-center font-mono text-xs font-medium tabular-nums">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              disabled={line.qty >= Math.min(line.stock, 20)}
                              onClick={() => updateQuantity(line.variantId, line.qty + 1)}
                              aria-label={`Aumentar cantidad de ${line.productName}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-ink hover:text-primary disabled:opacity-35 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="font-display text-base font-semibold text-ink tabular-nums">
                            {formatSoles(line.lineTotalCents)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Pie del drawer */}
            {summary.lines.length > 0 ? (
              <div className="border-t border-border bg-surface p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-soft">Subtotal</span>
                  <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                    {formatSoles(summary.subtotalCents)}
                  </span>
                </div>
                <p className="text-xs text-ink-soft">
                  El envío según distrito en Lima se calcula en el siguiente paso.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button to="/carrito" variant="outline" onClick={closeDrawer} className="w-full">
                    Ver carrito
                  </Button>
                  <Button to="/checkout" onClick={closeDrawer} className="w-full">
                    Ir a pagar
                  </Button>
                </div>
              </div>
            ) : null}
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
