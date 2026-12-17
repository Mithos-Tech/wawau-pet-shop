import { useEffect, useState, type ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  MessageCircle,
  QrCode,
  Upload,
  XCircle,
} from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { cn, formatSoles } from '@/src/lib/format';
import { formatLimaDateTimeLabel } from '@/src/lib/limaTime';
import {
  attachProof,
  getAppointmentByCode,
  getGroomers,
  getGroomingServices,
  GroomingServiceError,
} from '@/src/services/groomingService';
import { expireStaleAppointments } from '@/src/services/localDb';
import { useToastStore } from '@/src/store/toastStore';
import type { Appointment, AppointmentStatus } from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

const ALLOWED_PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PROOF_BYTES = 3 * 1024 * 1024;

interface AppointmentStatusMeta {
  label: string;
  description: string;
  variant: 'sun' | 'lila' | 'menta' | 'primary' | 'neutral';
  icon: typeof Clock;
}

const STATUS_META: Record<AppointmentStatus, AppointmentStatusMeta> = {
  pending_payment: {
    label: 'Pendiente de adelanto',
    description: 'Tu turno está retenido por 120 minutos. Envía tu captura de adelanto (30 %) por Yape o Plin.',
    variant: 'sun',
    icon: Clock,
  },
  payment_review: {
    label: 'Comprobante en revisión',
    description: 'Recibimos tu captura de demostración. En minutos el estudio confirmará la cita.',
    variant: 'lila',
    icon: FileCheck2,
  },
  confirmed: {
    label: 'Cita confirmada',
    description: 'Tu espacio en salón está asegurado. Te esperamos con 10 minutos de anticipación.',
    variant: 'menta',
    icon: CheckCircle2,
  },
  completed: {
    label: 'Atendida',
    description: 'La sesión en estudio finalizó correctamente.',
    variant: 'menta',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelada',
    description: 'La cita fue cancelada o venció su retención de 120 minutos y el horario quedó libre.',
    variant: 'neutral',
    icon: XCircle,
  },
  no_show: {
    label: 'No asistió',
    description: 'El turno figuró sin asistencia en el estudio.',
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

export default function AppointmentDetailPage() {
  const { code = '' } = useParams<{ code: string }>();
  const showToast = useToastStore((state) => state.showToast);

  const [appointment, setAppointment] = useState<Appointment | undefined>(() => {
    expireStaleAppointments();
    return getAppointmentByCode(code);
  });

  const [remainingMs, setRemainingMs] = useState<number>(() => {
    const found = getAppointmentByCode(code);
    return found ? Math.max(0, Date.parse(found.expiresAt) - Date.now()) : 0;
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    expireStaleAppointments();
    const fresh = getAppointmentByCode(code);
    setAppointment(fresh);
    setRemainingMs(fresh ? Math.max(0, Date.parse(fresh.expiresAt) - Date.now()) : 0);
    setSelectedFile(null);
    setUploadError(null);
  }, [code]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!appointment || appointment.status !== 'pending_payment') return;

    const tick = () => {
      const ms = Math.max(0, Date.parse(appointment.expiresAt) - Date.now());
      setRemainingMs(ms);
      if (ms === 0) {
        expireStaleAppointments();
        const refreshed = getAppointmentByCode(appointment.code);
        if (refreshed) setAppointment(refreshed);
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [appointment]);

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

    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setSelectedFile(file);
  };

  const handleSubmitProof = () => {
    if (!appointment) return;
    if (!selectedFile) {
      setUploadError('Selecciona primero tu captura de pago.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      const updated = attachProof(appointment.code, selectedFile);
      setAppointment(updated);
      showToast('Comprobante adjuntado. Tu cita pasó a revisión.', 'success');
    } catch (error) {
      if (error instanceof GroomingServiceError) {
        setUploadError(error.message);
        showToast(error.message, 'warning');
        const refreshed = getAppointmentByCode(appointment.code);
        if (refreshed) setAppointment(refreshed);
      } else {
        setUploadError('No pudimos adjuntar el comprobante.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (!appointment) {
    return (
      <section className="bg-base py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <Card tone="lila" className="mx-auto max-w-xl p-8 sm:p-12 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-ink shadow-sm">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              No encontramos la cita {code.toUpperCase()}
            </h1>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Puede que el código no exista o que se haya restablecido el estado de demostración en este navegador.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button to="/grooming">
                Ir a reservar grooming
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

  const statusMeta = STATUS_META[appointment.status];
  const StatusIcon = statusMeta.icon;
  const service = getGroomingServices().find((s) => s.id === appointment.serviceId);
  const groomer = getGroomers().find((g) => g.id === appointment.groomerId);
  const paymentInfo =
    BRAND.demoPayments.find((p) => p.method.toLowerCase() === appointment.paymentMethod) ??
    BRAND.demoPayments[0];

  return (
    <section className="bg-base py-10 sm:py-14 md:py-18">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-3">
            <SectionLabel index="05" label={`Cita ${appointment.code}`} />
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="font-display font-semibold text-ink"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Cita {appointment.code}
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
            <Button to="/grooming" variant="secondary">
              Nueva reserva
            </Button>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-12 items-start">
          <div className="md:col-span-7 space-y-6">
            {appointment.status === 'pending_payment' ? (
              <Card className="p-6 sm:p-7 space-y-6">
                {/* Cuenta regresiva de 120 min */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-sun/60 bg-sun/15 p-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-ink shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-ink-soft">
                        Retención de horario (120 min)
                      </p>
                      <p className="text-sm font-medium text-ink">
                        Adjunta tu adelanto antes de que expire la reserva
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

                {/* Datos de pago */}
                <div className="rounded-2xl border border-border bg-base p-4 sm:p-5 grid gap-5 sm:grid-cols-[120px_1fr] items-center">
                  <div className="mx-auto sm:mx-0 flex h-28 w-28 flex-col items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-surface p-2 text-center">
                    <QrCode className="h-12 w-12 text-ink" aria-hidden="true" />
                    <span className="mt-1 font-mono text-[10px] text-ink-soft">
                      QR {paymentInfo.method} Demo
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="text-ink-soft">Adelanto del 30 %:</span>{' '}
                      <strong className="font-display text-lg text-ink tabular-nums">
                        {formatSoles(appointment.depositCents)}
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

                {/* Subida de comprobante */}
                <div className="space-y-3 border-t border-border pt-5">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Adjuntar captura de adelanto
                  </h2>

                  <label
                    htmlFor="appointment-proof-input"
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
                        : 'Seleccionar imagen JPG, PNG o WebP'}
                    </span>
                    <span className="font-mono text-xs text-ink-soft">
                      Máximo 3 MB (simulación local)
                    </span>
                    <input
                      id="appointment-proof-input"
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
                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-base p-3">
                      <img
                        src={previewUrl}
                        alt={`Previsualización de ${selectedFile.name}`}
                        className="h-14 w-14 rounded-xl object-cover border border-border"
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
                    size="lg"
                    onClick={handleSubmitProof}
                    disabled={!selectedFile || isUploading}
                    className="w-full sm:w-auto"
                  >
                    {isUploading ? 'Enviando...' : 'Enviar comprobante'}
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ) : appointment.status === 'payment_review' ? (
              <Card tone="lila" className="p-6 sm:p-7 space-y-3">
                <div className="flex items-start gap-3">
                  <FileCheck2 className="h-6 w-6 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink">
                      Comprobante recibido
                    </h2>
                    <p className="mt-1 text-sm text-ink-soft">
                      Archivo adjunto:{' '}
                      <strong className="font-mono text-xs text-ink">
                        {appointment.paymentProofName ?? 'captura-demo.png'}
                      </strong>
                      . En un entorno productivo confirmaríamos el adelanto para activar tu turno.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-6 sm:p-7 space-y-3">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Estado actual: {statusMeta.label}
                </h2>
                <p className="text-sm text-ink-soft">{statusMeta.description}</p>
              </Card>
            )}
          </div>

          {/* Resumen lateral de cita */}
          <div className="md:col-span-5 md:sticky md:top-24">
            <Card className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Detalle del turno
                </h2>
                <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Fecha y hora</dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {formatLimaDateTimeLabel(appointment.startsAt)}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="font-mono text-xs text-ink-soft">Mascota</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {appointment.petName} ({appointment.size})
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-ink-soft">Raza</dt>
                    <dd className="mt-0.5 text-ink">{appointment.petBreed}</dd>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="font-mono text-xs text-ink-soft">Servicio</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {service?.name ?? appointment.serviceId}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-ink-soft">Especialista</dt>
                    <dd className="mt-0.5 text-ink">
                      {groomer?.name ?? appointment.groomerId}
                    </dd>
                  </div>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Contacto</dt>
                  <dd className="mt-0.5 text-ink">
                    {appointment.customerName} · {appointment.contactPhone}
                  </dd>
                </div>
                {appointment.notes ? (
                  <div>
                    <dt className="font-mono text-xs text-ink-soft">Indicaciones</dt>
                    <dd className="mt-0.5 text-ink-soft">{appointment.notes}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-ink-soft">Total servicio</span>
                  <span className="font-medium text-ink tabular-nums">
                    {formatSoles(appointment.totalCents)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-ink">Adelanto (30 %)</span>
                  <span className="font-display text-xl font-bold text-primary tabular-nums">
                    {formatSoles(appointment.depositCents)}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
