import { useEffect, useState, type ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  MessageCircle,
  Package,
  QrCode,
  Truck,
  Upload,
  XCircle,
} from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { STORE_SETTINGS } from '@/src/data/districts';
import { cn, formatSoles } from '@/src/lib/format';
import { expireStaleOrders } from '@/src/services/localDb';
import { orderService, OrderServiceError } from '@/src/services/orderService';
import { useToastStore } from '@/src/store/toastStore';
import type { Order, OrderStatus } from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

const ALLOWED_PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PROOF_BYTES = 3 * 1024 * 1024; // 3 MB

interface StatusBadgeMeta {
  label: string;
  description: string;
  variant: 'sun' | 'lila' | 'menta' | 'primary' | 'neutral';
  icon: typeof Clock;
}

const STATUS_META: Record<OrderStatus, StatusBadgeMeta> = {
  pending_payment: {
    label: 'Pendiente de pago',
    description: 'Tu stock está reservado. Transfiere por Yape o Plin y adjunta tu captura.',
    variant: 'sun',
    icon: Clock,
  },
  payment_review: {
    label: 'Comprobante en revisión',
    description: 'Recibimos tu captura de demostración. El equipo valida el abono en minutos.',
    variant: 'lila',
    icon: FileCheck2,
  },
  confirmed: {
    label: 'Pago confirmado',
    description: 'Tu pedido ya fue aprobado y pasó a preparación.',
    variant: 'menta',
    icon: CheckCircle2,
  },
  preparing: {
    label: 'Preparando pedido',
    description: 'Estamos empaquetando tus productos en tienda.',
    variant: 'lila',
    icon: Package,
  },
  shipped: {
    label: 'En camino',
    description: 'El repartidor ya salió hacia tu distrito en Lima.',
    variant: 'primary',
    icon: Truck,
  },
  delivered: {
    label: 'Entregado',
    description: 'Tu pedido fue entregado correctamente.',
    variant: 'menta',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelado',
    description: 'El plazo de reserva venció sin comprobante y el stock volvió a tienda.',
    variant: 'neutral',
    icon: XCircle,
  },
};

function formatCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export default function OrderDetailPage() {
  const { code = '' } = useParams<{ code: string }>();
  const showToast = useToastStore((state) => state.showToast);

  const [order, setOrder] = useState<Order | undefined>(() => {
    expireStaleOrders();
    return orderService.getOrderByCode(code);
  });
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    const found = orderService.getOrderByCode(code);
    return found ? Math.max(0, Date.parse(found.expiresAt) - Date.now()) : 0;
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Recargar si cambia el parámetro de ruta
  useEffect(() => {
    expireStaleOrders();
    const fresh = orderService.getOrderByCode(code);
    setOrder(fresh);
    setRemainingMs(fresh ? Math.max(0, Date.parse(fresh.expiresAt) - Date.now()) : 0);
    setSelectedFile(null);
    setUploadError(null);
  }, [code]);

  // Limpiar URL de previsualización en memoria
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Temporizador regresivo en vivo mientras esté pendiente de pago
  useEffect(() => {
    if (!order || order.status !== 'pending_payment') return;

    const updateTimer = () => {
      const ms = Math.max(0, Date.parse(order.expiresAt) - Date.now());
      setRemainingMs(ms);
      if (ms === 0) {
        expireStaleOrders();
        const refreshed = orderService.getOrderByCode(order.code);
        if (refreshed) {
          setOrder(refreshed);
        }
      }
    };

    updateTimer();
    const timerId = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timerId);
  }, [order]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    if (!ALLOWED_PROOF_TYPES.has(file.type)) {
      setUploadError('Formato no compatible. Sube una imagen JPG, PNG o WebP.');
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_PROOF_BYTES) {
      setUploadError('La imagen supera el máximo de 3 MB.');
      setSelectedFile(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setSelectedFile(file);
  };

  const handleProofSubmit = () => {
    if (!order) return;
    if (!selectedFile) {
      setUploadError('Selecciona primero la captura de tu transferencia.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      const updated = orderService.submitPaymentProof(order.code, selectedFile.name);
      setOrder(updated);
      showToast('Comprobante enviado. Tu pedido pasó a revisión.', 'success');
    } catch (error) {
      if (error instanceof OrderServiceError) {
        setUploadError(error.message);
        showToast(error.message, 'warning');
        const refreshed = orderService.getOrderByCode(order.code);
        if (refreshed) setOrder(refreshed);
      } else {
        setUploadError('No pudimos adjuntar el comprobante.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (!order) {
    return (
      <section className="bg-base py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <Card tone="lila" className="mx-auto max-w-xl p-8 sm:p-12 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-ink shadow-sm">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              No encontramos el pedido {code.toUpperCase()}
            </h1>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Es posible que el enlace haya expirado o que se haya restablecido el estado de demostración en este navegador.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button to="/tienda">
                Ir a la tienda
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/" variant="outline">
                Volver al inicio
              </Button>
            </div>
          </Card>
        </div>
      </section>
    );
  }

  const statusMeta = STATUS_META[order.status];
  const StatusIcon = statusMeta.icon;
  const paymentInfo =
    BRAND.demoPayments.find((p) => p.method.toLowerCase() === order.paymentMethod) ??
    BRAND.demoPayments[0];

  return (
    <section className="bg-base py-10 sm:py-14 md:py-18">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-8">
        {/* Cabecera del pedido */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-3">
            <SectionLabel index="04" label={`Pedido ${order.code}`} />
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="font-display font-semibold text-ink"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Pedido {order.code}
              </h1>
              <Pill variant={statusMeta.variant} className="px-3.5 py-1.5 text-xs">
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {statusMeta.label}
              </Pill>
            </div>
            <p className="max-w-2xl text-sm sm:text-base text-ink-soft">
              {statusMeta.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              onClick={() => showToast(BRAND.demoContactToast, 'info')}
            >
              <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
              Consultar por WhatsApp
            </Button>
            <Button to="/tienda" variant="secondary">
              Seguir comprando
            </Button>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-12 items-start">
          {/* Columna izquierda: Pago, temporizador y comprobante */}
          <div className="md:col-span-7 space-y-6">
            {order.status === 'pending_payment' ? (
              <Card tone="surface" className="p-6 sm:p-7 space-y-6">
                {/* Temporizador 24h */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-sun/60 bg-sun/15 p-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-ink shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-ink-soft">
                        Reserva de stock activa ({STORE_SETTINGS.orderHoldHours} h)
                      </p>
                      <p className="text-sm font-medium text-ink">
                        Sube tu captura antes de que venza el plazo
                      </p>
                    </div>
                  </div>
                  <span
                    aria-live="off"
                    className="font-mono text-xl font-semibold text-ink tabular-nums"
                  >
                    {formatCountdown(remainingMs)}
                  </span>
                </div>

                {/* Datos Yape / Plin */}
                <div className="space-y-3">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Datos para transferir con {paymentInfo.method}
                  </h2>
                  <div className="rounded-2xl border border-border bg-base p-4 sm:p-5 grid gap-5 sm:grid-cols-[128px_1fr] items-center">
                    <div className="mx-auto sm:mx-0 flex h-32 w-32 flex-col items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-surface p-3 text-center">
                      <QrCode className="h-14 w-14 text-ink" aria-hidden="true" />
                      <span className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                        QR {paymentInfo.method} Demo
                      </span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="text-ink-soft">Monto exacto:</span>{' '}
                        <strong className="font-display text-lg text-ink tabular-nums">
                          {formatSoles(order.totalCents)}
                        </strong>
                      </p>
                      <p>
                        <span className="text-ink-soft">Número:</span>{' '}
                        <strong className="font-mono text-ink">{paymentInfo.number}</strong>
                      </p>
                      <p>
                        <span className="text-ink-soft">Titular:</span>{' '}
                        <strong className="font-medium text-ink">{paymentInfo.holder}</strong>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Subida de comprobante */}
                <div className="space-y-4 border-t border-border pt-5">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink">
                      Adjunta tu captura de pago
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-ink-soft">
                      Formatos aceptados: JPG, PNG o WebP hasta 3 MB (simulación local en tu navegador).
                    </p>
                  </div>

                  <div className="space-y-3">
                    <label
                      htmlFor="payment-proof-input"
                      className={cn(
                        'flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors',
                        uploadError
                          ? 'border-error/60 bg-error/5'
                          : 'border-border bg-base hover:border-primary/50',
                      )}
                    >
                      <Upload className="h-6 w-6 text-primary" aria-hidden="true" />
                      <span className="text-sm font-medium text-ink">
                        {selectedFile
                          ? `Archivo listo: ${selectedFile.name}`
                          : 'Elegir imagen de comprobante'}
                      </span>
                      <span className="font-mono text-xs text-ink-soft">
                        JPG, PNG o WebP · máx. 3 MB
                      </span>
                      <input
                        id="payment-proof-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>

                    {uploadError ? (
                      <p role="alert" className="text-xs font-medium text-error">
                        {uploadError}
                      </p>
                    ) : null}

                    {previewUrl && selectedFile ? (
                      <div className="flex items-center gap-4 rounded-2xl border border-border bg-base p-3">
                        <img
                          src={previewUrl}
                          alt={`Previsualización de ${selectedFile.name}`}
                          className="h-16 w-16 rounded-xl object-cover border border-border"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">
                            {selectedFile.name}
                          </p>
                          <p className="font-mono text-xs text-ink-soft">
                            {(selectedFile.size / 1024).toFixed(0)} KB
                          </p>
                        </div>
                      </div>
                    ) : null}

                    <Button
                      type="button"
                      size="lg"
                      onClick={handleProofSubmit}
                      disabled={!selectedFile || isUploading}
                      className="w-full sm:w-auto"
                    >
                      {isUploading ? 'Enviando captura...' : 'Enviar comprobante'}
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Card>
            ) : order.status === 'payment_review' ? (
              <Card tone="lila" className="p-6 sm:p-7 space-y-4">
                <div className="flex items-start gap-3">
                  <FileCheck2 className="h-6 w-6 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl font-semibold text-ink">
                      Comprobante recibido
                    </h2>
                    <p className="text-sm text-ink-soft leading-relaxed">
                      Archivo registrado:{' '}
                      <strong className="font-mono text-xs text-ink">
                        {order.paymentProofName ?? 'captura-demo.png'}
                      </strong>
                      . En un entorno real nuestro equipo confirmaría el abono para iniciar el despacho.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <Card tone="surface" className="p-6 sm:p-7 space-y-3">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Estado actual: {statusMeta.label}
                </h2>
                <p className="text-sm text-ink-soft">{statusMeta.description}</p>
                {order.status === 'cancelled' ? (
                  <div className="pt-2">
                    <Button to="/tienda">Volver a explorar productos</Button>
                  </div>
                ) : null}
              </Card>
            )}

            {/* Datos de entrega */}
            <Card className="p-6 sm:p-7 space-y-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                Datos de entrega y contacto
              </h2>
              <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Destinatario</dt>
                  <dd className="mt-0.5 font-medium text-ink">{order.customerName}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Celular</dt>
                  <dd className="mt-0.5 font-mono text-ink">{order.customerPhone}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Distrito</dt>
                  <dd className="mt-0.5 font-medium text-ink">{order.district}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Método elegido</dt>
                  <dd className="mt-0.5 font-medium text-ink uppercase">
                    {order.paymentMethod}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-mono text-xs text-ink-soft">Dirección</dt>
                  <dd className="mt-0.5 text-ink">{order.address}</dd>
                </div>
                {order.notes ? (
                  <div className="sm:col-span-2">
                    <dt className="font-mono text-xs text-ink-soft">Referencias</dt>
                    <dd className="mt-0.5 text-ink-soft">{order.notes}</dd>
                  </div>
                ) : null}
              </dl>
            </Card>
          </div>

          {/* Columna derecha: Detalle de productos */}
          <div className="md:col-span-5 md:sticky md:top-24">
            <Card className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Detalle del pedido
                </h2>
                <Link
                  to="/tienda"
                  className="font-mono text-xs text-primary hover:underline underline-offset-4"
                >
                  Ir a tienda
                </Link>
              </div>

              <ul className="space-y-3 text-sm">
                {order.items.map((item) => (
                  <li
                    key={item.variantId}
                    className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 last:border-none last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{item.productName}</p>
                      <p className="font-mono text-xs text-ink-soft">
                        {item.variantLabel} · {formatSoles(item.unitPriceCents)} × {item.qty}
                      </p>
                    </div>
                    <span className="font-mono font-medium text-ink tabular-nums shrink-0">
                      {formatSoles(item.unitPriceCents * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2.5 border-y border-border py-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {formatSoles(order.subtotalCents)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Envío ({order.district})</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {order.shippingCents === 0 ? 'Gratis' : formatSoles(order.shippingCents)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between">
                <span className="font-medium text-ink">Total</span>
                <span className="font-display text-2xl font-semibold text-ink tabular-nums">
                  {formatSoles(order.totalCents)}
                </span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
