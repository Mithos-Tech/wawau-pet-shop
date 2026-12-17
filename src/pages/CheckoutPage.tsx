import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { STORE_SETTINGS } from '@/src/data/districts';
import { cn, formatSoles } from '@/src/lib/format';
import { catalogService } from '@/src/services/catalogService';
import {
  checkoutCustomerSchema,
  orderService,
  OrderServiceError,
} from '@/src/services/orderService';
import { useCartStore } from '@/src/store/cartStore';
import { useAuthStore } from '@/src/store/authStore';
import { useToastStore } from '@/src/store/toastStore';
import type { PaymentMethod } from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

type FieldErrors = Partial<
  Record<
    | 'customerName'
    | 'customerPhone'
    | 'customerEmail'
    | 'district'
    | 'address'
    | 'notes'
    | 'paymentMethod',
    string
  >
>;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const revalidateAgainstStock = useCartStore((state) => state.revalidateAgainstStock);
  const showToast = useToastStore((state) => state.showToast);

  const [customerName, setCustomerName] = useState(authUser?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(authUser?.phone ?? '');
  const [customerEmail, setCustomerEmail] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yape');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const districts = catalogService.getDistricts();
  const summary = catalogService.calculateTotals(items, district || undefined);
  const selectedDistrictObj = districts.find((d) => d.name === district);
  const selectedPaymentInfo =
    BRAND.demoPayments.find((p) => p.method.toLowerCase() === paymentMethod) ??
    BRAND.demoPayments[0];

  const handleFieldClearError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const parsed = checkoutCustomerSchema.safeParse({
      customerName,
      customerPhone,
      customerEmail,
      district,
      address,
      notes,
      paymentMethod,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      const firstId = parsed.error.issues[0]?.path[0];
      if (typeof firstId === 'string') {
        const el = document.getElementById(`checkout-${firstId}`);
        el?.focus();
      }
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const order = orderService.createOrder({
        ownerId: authUser?.id,
        customerName,
        customerPhone,
        customerEmail: customerEmail || undefined,
        district,
        address,
        notes,
        paymentMethod,
        items: summary.lines.map((line) => ({
          variantId: line.variantId,
          qty: line.qty,
        })),
      });

      clearCart();
      showToast(`Pedido ${order.code} registrado. Reserva válida por 24 h.`, 'success');
      navigate(`/pedido/${order.code}`);
    } catch (error) {
      if (error instanceof OrderServiceError) {
        setSubmitError(error.message);
        showToast(error.message, 'warning');
        if (
          error.code === 'insufficient_stock' ||
          error.code === 'variant_unavailable'
        ) {
          revalidateAgainstStock();
        }
      } else {
        setSubmitError('Ocurrió un problema al registrar tu pedido. Intenta nuevamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (summary.lines.length === 0) {
    return (
      <section className="bg-base py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <div className="mb-8 space-y-3">
            <SectionLabel index="04" label="Checkout" />
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Finalizar pedido.
            </h1>
          </div>

          <Card tone="lila" className="mx-auto max-w-xl p-8 sm:p-12 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Tu carrito está vacío
            </h2>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Agrega productos desde la tienda antes de completar tus datos de envío en Lima.
            </p>
            <div className="pt-2">
              <Button to="/tienda" size="lg">
                Explorar tienda
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-base py-10 sm:py-14 md:py-18">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-3">
            <SectionLabel index="04" label="Checkout" />
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Confirma tu pedido.
            </h1>
          </div>
          <Link
            to="/carrito"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al carrito
          </Link>
        </div>

        {/* Resumen colapsable en móvil */}
        <div className="md:hidden mb-6">
          <details className="rounded-[20px] border border-border bg-surface p-4 shadow-[var(--shadow-soft)] group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-ink">
              <span className="inline-flex items-center gap-2">
                <ChevronDown
                  className="h-4 w-4 text-ink-soft transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
                Ver resumen ({summary.lines.reduce((a, l) => a + l.qty, 0)} art.)
              </span>
              <span className="font-display text-lg font-semibold text-ink tabular-nums">
                {formatSoles(summary.totalCents)}
              </span>
            </summary>

            <div className="mt-4 border-t border-border pt-4 space-y-3">
              <ul className="space-y-2.5 text-sm">
                {summary.lines.map((line) => (
                  <li key={line.variantId} className="flex items-center justify-between gap-3">
                    <span className="text-ink-soft truncate">
                      {line.qty}× {line.productName} ({line.variantLabel})
                    </span>
                    <span className="font-mono text-xs font-medium text-ink tabular-nums shrink-0">
                      {formatSoles(line.lineTotalCents)}
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="space-y-1.5 border-t border-border pt-3 text-xs">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {formatSoles(summary.subtotalCents)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Envío</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {summary.shippingCents === null
                      ? 'Por calcular'
                      : summary.shippingCents === 0
                        ? 'Gratis'
                        : formatSoles(summary.shippingCents)}
                  </dd>
                </div>
              </dl>
            </div>
          </details>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid gap-8 md:grid-cols-12 items-start">
          {/* Columna de formulario */}
          <div className="md:col-span-7 lg:col-span-7 space-y-6">
            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-error/40 bg-error/10 p-4 text-sm text-error"
              >
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">No pudimos registrar tu pedido</p>
                  <p className="mt-0.5">{submitError}</p>
                </div>
              </div>
            ) : null}

            {/* [ 01 ] Contacto */}
            <Card className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-medium tracking-wider text-primary">
                    [ 01 ] CONTACTO
                  </span>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    ¿Quién recibe el pedido?
                  </h2>
                </div>
                <Pill variant="neutral">Paso 1 de 3</Pill>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="checkout-customerName"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Nombre y apellido <span className="text-error">*</span>
                  </label>
                  <input
                    id="checkout-customerName"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      handleFieldClearError('customerName');
                    }}
                    placeholder="Ej. Camila Paredes"
                    aria-invalid={Boolean(fieldErrors.customerName)}
                    aria-describedby={
                      fieldErrors.customerName ? 'error-customerName' : undefined
                    }
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-primary/35',
                      fieldErrors.customerName ? 'border-error' : 'border-border',
                    )}
                  />
                  {fieldErrors.customerName ? (
                    <p id="error-customerName" className="mt-1.5 text-xs text-error">
                      {fieldErrors.customerName}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-customerPhone"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Celular (Perú) <span className="text-error">*</span>
                    </label>
                    <div
                      className={cn(
                        'flex items-center rounded-xl border bg-base overflow-hidden focus-within:ring-2 focus-within:ring-primary/35',
                        fieldErrors.customerPhone ? 'border-error' : 'border-border',
                      )}
                    >
                      <span className="px-3.5 py-2.5 font-mono text-xs font-medium text-ink-soft border-r border-border bg-surface select-none">
                        +51
                      </span>
                      <input
                        id="checkout-customerPhone"
                        name="customerPhone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={9}
                        autoComplete="tel-national"
                        required
                        value={customerPhone}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 9);
                          setCustomerPhone(digitsOnly);
                          handleFieldClearError('customerPhone');
                        }}
                        placeholder="999111222"
                        aria-invalid={Boolean(fieldErrors.customerPhone)}
                        aria-describedby={
                          fieldErrors.customerPhone
                            ? 'error-customerPhone'
                            : 'hint-customerPhone'
                        }
                        className="w-full min-h-[44px] bg-transparent px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none"
                      />
                    </div>
                    {fieldErrors.customerPhone ? (
                      <p id="error-customerPhone" className="mt-1.5 text-xs text-error">
                        {fieldErrors.customerPhone}
                      </p>
                    ) : (
                      <p id="hint-customerPhone" className="mt-1.5 text-xs text-ink-soft">
                        9 dígitos empezando en 9 para coordinar entrega.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-customerEmail"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Correo electrónico <span className="text-ink-soft font-normal">(opcional)</span>
                    </label>
                    <input
                      id="checkout-customerEmail"
                      name="customerEmail"
                      type="email"
                      autoComplete="email"
                      value={customerEmail}
                      onChange={(e) => {
                        setCustomerEmail(e.target.value);
                        handleFieldClearError('customerEmail');
                      }}
                      placeholder="camila@ejemplo.pe"
                      aria-invalid={Boolean(fieldErrors.customerEmail)}
                      aria-describedby={
                        fieldErrors.customerEmail ? 'error-customerEmail' : undefined
                      }
                      className={cn(
                        'w-full min-h-[44px] rounded-xl border bg-base px-4 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-primary/35',
                        fieldErrors.customerEmail ? 'border-error' : 'border-border',
                      )}
                    />
                    {fieldErrors.customerEmail ? (
                      <p id="error-customerEmail" className="mt-1.5 text-xs text-error">
                        {fieldErrors.customerEmail}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>

            {/* [ 02 ] Entrega */}
            <Card className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-medium tracking-wider text-primary">
                    [ 02 ] ENTREGA
                  </span>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Dirección en Lima Metropolitana
                  </h2>
                </div>
                <Pill variant="neutral">Paso 2 de 3</Pill>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="checkout-district"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Distrito <span className="text-error">*</span>
                  </label>
                  <select
                    id="checkout-district"
                    name="district"
                    required
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      handleFieldClearError('district');
                    }}
                    aria-invalid={Boolean(fieldErrors.district)}
                    aria-describedby={fieldErrors.district ? 'error-district' : 'hint-district'}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35',
                      fieldErrors.district ? 'border-error' : 'border-border',
                    )}
                  >
                    <option value="">Elige tu distrito...</option>
                    {districts.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name} — {formatSoles(item.feeCents)}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.district ? (
                    <p id="error-district" className="mt-1.5 text-xs text-error">
                      {fieldErrors.district}
                    </p>
                  ) : (
                    <p id="hint-district" className="mt-1.5 text-xs text-ink-soft">
                      Envío gratis desde {formatSoles(STORE_SETTINGS.freeShippingThresholdCents)}.
                      {selectedDistrictObj && summary.shippingCents === 0
                        ? ` En ${selectedDistrictObj.name} ya calificas para envío gratis.`
                        : ''}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Calle, número y departamento <span className="text-error">*</span>
                  </label>
                  <input
                    id="checkout-address"
                    name="address"
                    type="text"
                    autoComplete="street-address"
                    required
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      handleFieldClearError('address');
                    }}
                    placeholder="Ej. Av. José Pardo 432, Dpto. 502"
                    aria-invalid={Boolean(fieldErrors.address)}
                    aria-describedby={fieldErrors.address ? 'error-address' : undefined}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-primary/35',
                      fieldErrors.address ? 'border-error' : 'border-border',
                    )}
                  />
                  {fieldErrors.address ? (
                    <p id="error-address" className="mt-1.5 text-xs text-error">
                      {fieldErrors.address}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Referencias de entrega <span className="text-ink-soft font-normal">(opcional)</span>
                  </label>
                  <textarea
                    id="checkout-notes"
                    name="notes"
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => {
                      setNotes(e.target.value);
                      handleFieldClearError('notes');
                    }}
                    placeholder="Ej. Portón verde, dejar en recepción o tocar timbre 502."
                    aria-invalid={Boolean(fieldErrors.notes)}
                    aria-describedby={fieldErrors.notes ? 'error-notes' : undefined}
                    className={cn(
                      'w-full rounded-xl border bg-base px-4 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-primary/35',
                      fieldErrors.notes ? 'border-error' : 'border-border',
                    )}
                  />
                  {fieldErrors.notes ? (
                    <p id="error-notes" className="mt-1.5 text-xs text-error">
                      {fieldErrors.notes}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>

            {/* [ 03 ] Pago (Solo Yape o Plin) */}
            <Card className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-medium tracking-wider text-primary">
                    [ 03 ] PAGO
                  </span>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Transferencia por Yape o Plin
                  </h2>
                </div>
                <Pill variant="lila">Solo demo</Pill>
              </div>

              <fieldset className="space-y-4">
                <legend className="text-sm font-medium text-ink">
                  Elige tu billetera móvil:
                </legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {(['yape', 'plin'] as const).map((method) => {
                    const selected = paymentMethod === method;
                    const label = method === 'yape' ? 'Yape' : 'Plin';
                    return (
                      <label
                        key={method}
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-2xl border p-4 cursor-pointer transition-colors min-h-[56px]',
                          selected
                            ? 'border-primary bg-primary/8 text-ink ring-2 ring-primary/25'
                            : 'border-border bg-base text-ink-soft hover:border-primary/40',
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method}
                            checked={selected}
                            onChange={() => {
                              setPaymentMethod(method);
                              handleFieldClearError('paymentMethod');
                            }}
                            className="h-4 w-4 accent-primary"
                          />
                          <span className="font-display text-base font-semibold text-ink">
                            {label}
                          </span>
                        </span>
                        <Smartphone className="h-4 w-4 text-primary" aria-hidden="true" />
                      </label>
                    );
                  })}
                </div>

                {/* Detalle Yape / Plin */}
                <div className="rounded-2xl border border-border bg-base p-4 sm:p-5 grid gap-5 sm:grid-cols-[128px_1fr] items-center">
                  <div className="mx-auto sm:mx-0 flex h-32 w-32 flex-col items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-surface p-3 text-center">
                    <QrCode className="h-14 w-14 text-ink" aria-hidden="true" />
                    <span className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                      QR {selectedPaymentInfo.method} Demo
                    </span>
                  </div>

                  <div className="space-y-2.5 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-ink-soft">Número:</span>
                      <span className="font-mono text-sm font-semibold text-ink">
                        {selectedPaymentInfo.number}
                      </span>
                      <span className="text-ink-soft">·</span>
                      <span className="font-medium text-ink">
                        {selectedPaymentInfo.holder}
                      </span>
                    </div>
                    <ol className="list-decimal pl-4 space-y-1 text-xs sm:text-sm text-ink-soft">
                      <li>Confirma tu pedido para reservar el stock por {STORE_SETTINGS.orderHoldHours} horas.</li>
                      <li>Realiza la transferencia por {selectedPaymentInfo.method} al número mostrado.</li>
                      <li>Sube tu captura en la pantalla de confirmación para validarlo.</li>
                    </ol>
                  </div>
                </div>
              </fieldset>
            </Card>
          </div>

          {/* Columna de resumen pegajoso en tablet y desktop */}
          <div className="md:col-span-5 lg:col-span-5 md:sticky md:top-24">
            <Card className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Tu pedido
                </h2>
                <span className="font-mono text-xs text-ink-soft">
                  {summary.lines.reduce((acc, l) => acc + l.qty, 0)} unidades
                </span>
              </div>

              <ul className="space-y-3.5 max-h-[340px] overflow-y-auto pr-1">
                {summary.lines.map((line) => (
                  <li key={line.variantId} className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border/70">
                      <ImageWithFallback
                        src={line.image}
                        alt={line.productName}
                        fallbackLabel={line.productName}
                        pastel={line.pastel}
                        variant="product"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{line.productName}</p>
                      <p className="font-mono text-xs text-ink-soft">
                        {line.variantLabel} × {line.qty}
                      </p>
                    </div>
                    <p className="font-mono text-sm font-medium text-ink tabular-nums shrink-0">
                      {formatSoles(line.lineTotalCents)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2.5 border-y border-border py-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {formatSoles(summary.subtotalCents)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-ink-soft">
                    Envío {district ? `(${district})` : ''}
                  </dt>
                  <dd
                    className={cn(
                      'font-medium tabular-nums',
                      summary.shippingCents === 0 ? 'text-success' : 'text-ink',
                    )}
                  >
                    {summary.shippingCents === null
                      ? 'Por calcular'
                      : summary.shippingCents === 0
                        ? 'Gratis'
                        : formatSoles(summary.shippingCents)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between">
                <span className="font-medium text-ink">Total a pagar</span>
                <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                  {formatSoles(summary.totalCents)}
                </span>
              </div>

              <div className="space-y-3 pt-1">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? 'Registrando pedido...' : 'Confirmar pedido'}
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </Button>

                <div className="flex items-start gap-2 rounded-xl bg-base p-3 text-xs text-ink-soft">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Reserva de stock válida por {STORE_SETTINGS.orderHoldHours} horas sin pagos reales ni tarjeta.
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </form>
      </div>
    </section>
  );
}
