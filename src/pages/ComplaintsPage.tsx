import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Printer,
} from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { cn, formatSoles } from '@/src/lib/format';
import { formatLimaDateTimeLabel } from '@/src/lib/limaTime';
import {
  complaintInputSchema,
  complaintService,
  ComplaintServiceError,
} from '@/src/services/complaintService';
import { useToastStore } from '@/src/store/toastStore';
import type {
  Complaint,
  ComplaintDocType,
  ComplaintItemType,
  ComplaintKind,
} from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

type ComplaintErrors = Partial<
  Record<
    | 'consumerName'
    | 'docType'
    | 'docNumber'
    | 'address'
    | 'phone'
    | 'email'
    | 'guardianName'
    | 'kind'
    | 'itemType'
    | 'claimedAmountSoles'
    | 'itemDescription'
    | 'detail'
    | 'consumerRequest'
    | 'acceptedDataNotice',
    string
  >
>;

const DOC_HINTS: Record<ComplaintDocType, string> = {
  DNI: '8 dígitos numéricos (ej. 71234567)',
  CE: '9 a 12 caracteres alfanuméricos',
  PASAPORTE: '6 a 12 caracteres alfanuméricos',
  RUC: '11 dígitos numéricos',
};

export default function ComplaintsPage() {
  const showToast = useToastStore((state) => state.showToast);

  const [consumerName, setConsumerName] = useState('');
  const [docType, setDocType] = useState<ComplaintDocType>('DNI');
  const [docNumber, setDocNumber] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [kind, setKind] = useState<ComplaintKind>('reclamo');
  const [itemType, setItemType] = useState<ComplaintItemType>('producto');
  const [claimedAmountSoles, setClaimedAmountSoles] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [detail, setDetail] = useState('');
  const [consumerRequest, setConsumerRequest] = useState('');
  const [acceptedDataNotice, setAcceptedDataNotice] = useState(false);

  const [errors, setErrors] = useState<ComplaintErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Complaint | null>(null);

  const clearFieldError = (field: keyof ComplaintErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const payload = {
      consumerName,
      docType,
      docNumber,
      address,
      phone,
      email,
      isMinor,
      guardianName,
      kind,
      itemType,
      claimedAmountSoles,
      itemDescription,
      detail,
      consumerRequest,
      acceptedDataNotice,
    };

    const parsed = complaintInputSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: ComplaintErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ComplaintErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      const firstKey = parsed.error.issues[0]?.path[0];
      if (typeof firstKey === 'string') {
        document.getElementById(`lr-${firstKey}`)?.focus();
      }
      return;
    }

    setErrors({});
    try {
      const created = complaintService.create(payload);
      setReceipt(created);
      showToast(`Hoja de reclamación ${created.code} registrada.`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      if (error instanceof ComplaintServiceError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('No pudimos registrar tu solicitud. Intenta nuevamente.');
      }
    }
  };

  if (receipt) {
    return (
      <section className="bg-base py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
              <SectionLabel index="08" label="Constancia" />
              <Button onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir constancia
              </Button>
            </div>

            <Card className="p-7 sm:p-10 space-y-6 print:border-ink/40 print:shadow-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
                <div>
                  <p className="font-mono text-xs text-ink-soft">
                    Libro de Reclamaciones · {BRAND.name} (Demostración)
                  </p>
                  <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-ink">
                    Constancia {receipt.code}
                  </h1>
                </div>
                <Pill variant="menta">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Registrado
                </Pill>
              </div>

              <p className="rounded-2xl border border-primary/30 bg-lila/25 p-4 text-sm font-medium text-ink">
                Te responderemos dentro del plazo que establece la normativa vigente. Guarda o imprime esta copia con tu código de seguimiento.
              </p>

              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Fecha y hora (Lima)</dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {formatLimaDateTimeLabel(receipt.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Tipo</dt>
                  <dd className="mt-0.5 font-semibold text-ink uppercase">
                    {receipt.kind}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Consumidor</dt>
                  <dd className="mt-0.5 text-ink">{receipt.consumerName}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Documento</dt>
                  <dd className="mt-0.5 font-mono text-ink">
                    {receipt.docType} {receipt.docNumber}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Correo</dt>
                  <dd className="mt-0.5 text-ink">{receipt.email}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Domicilio</dt>
                  <dd className="mt-0.5 text-ink">{receipt.address}</dd>
                </div>
                {receipt.guardianName ? (
                  <div className="sm:col-span-2">
                    <dt className="font-mono text-xs text-ink-soft">Padre / madre o apoderado</dt>
                    <dd className="mt-0.5 text-ink">{receipt.guardianName}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="font-mono text-xs text-ink-soft">Bien contratado</dt>
                  <dd className="mt-0.5 text-ink capitalize">
                    {receipt.itemType} — {receipt.itemDescription}
                  </dd>
                </div>
                {typeof receipt.claimedAmountCents === 'number' ? (
                  <div>
                    <dt className="font-mono text-xs text-ink-soft">Monto reclamado</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-ink">
                      {formatSoles(receipt.claimedAmountCents)}
                    </dd>
                  </div>
                ) : null}
                <div className="sm:col-span-2">
                  <dt className="font-mono text-xs text-ink-soft">Detalle</dt>
                  <dd className="mt-1 whitespace-pre-wrap rounded-xl bg-base p-3.5 text-ink">
                    {receipt.detail}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-mono text-xs text-ink-soft">Pedido del consumidor</dt>
                  <dd className="mt-1 whitespace-pre-wrap rounded-xl bg-base p-3.5 text-ink">
                    {receipt.consumerRequest}
                  </dd>
                </div>
              </dl>

              <div className="print:hidden flex flex-wrap gap-3 border-t border-border pt-5">
                <Button onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Imprimir constancia
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setReceipt(null);
                    setDetail('');
                    setConsumerRequest('');
                  }}
                >
                  Registrar otra hoja
                </Button>
                <Button to="/" variant="ghost">
                  Volver al inicio
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-base py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="space-y-3">
            <SectionLabel index="08" label="Libro de Reclamaciones" />
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="font-display font-semibold text-ink"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Libro de Reclamaciones Virtual
              </h1>
              <Pill variant="lila">
                <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Modo demostración
              </Pill>
            </div>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              {BRAND.name} · {BRAND.studioAddress}. Conforme al Código de Protección y Defensa del Consumidor (simulación local sin envíos externos).
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-error/40 bg-error/10 p-4 text-sm text-error"
              >
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <p>{submitError}</p>
              </div>
            ) : null}

            {/* 1. Identificación del consumidor */}
            <Card className="p-6 sm:p-7 space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink border-b border-border pb-3">
                1. Identificación del consumidor
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="lr-consumerName" className="block text-sm font-medium text-ink mb-1">
                    Nombre completo o razón social <span className="text-error">*</span>
                  </label>
                  <input
                    id="lr-consumerName"
                    type="text"
                    value={consumerName}
                    onChange={(e) => {
                      setConsumerName(e.target.value);
                      clearFieldError('consumerName');
                    }}
                    aria-invalid={Boolean(errors.consumerName)}
                    aria-describedby={errors.consumerName ? 'err-consumerName' : undefined}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 text-sm text-ink',
                      errors.consumerName ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.consumerName ? (
                    <p id="err-consumerName" className="mt-1 text-xs text-error">
                      {errors.consumerName}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="lr-docType" className="block text-sm font-medium text-ink mb-1">
                    Tipo de documento <span className="text-error">*</span>
                  </label>
                  <select
                    id="lr-docType"
                    value={docType}
                    onChange={(e) => {
                      setDocType(e.target.value as ComplaintDocType);
                      clearFieldError('docNumber');
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 text-sm text-ink"
                  >
                    <option value="DNI">DNI</option>
                    <option value="CE">Carné de Extranjería (CE)</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="RUC">RUC</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="lr-docNumber" className="block text-sm font-medium text-ink mb-1">
                    Número de documento <span className="text-error">*</span>
                  </label>
                  <input
                    id="lr-docNumber"
                    type="text"
                    value={docNumber}
                    onChange={(e) => {
                      setDocNumber(e.target.value);
                      clearFieldError('docNumber');
                    }}
                    aria-invalid={Boolean(errors.docNumber)}
                    aria-describedby={errors.docNumber ? 'err-docNumber' : 'hint-docNumber'}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 font-mono text-sm text-ink',
                      errors.docNumber ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.docNumber ? (
                    <p id="err-docNumber" className="mt-1 text-xs text-error">
                      {errors.docNumber}
                    </p>
                  ) : (
                    <p id="hint-docNumber" className="mt-1 text-xs text-ink-soft">
                      {DOC_HINTS[docType]}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="lr-address" className="block text-sm font-medium text-ink mb-1">
                    Domicilio <span className="text-error">*</span>
                  </label>
                  <input
                    id="lr-address"
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      clearFieldError('address');
                    }}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'err-address' : undefined}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 text-sm text-ink',
                      errors.address ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.address ? (
                    <p id="err-address" className="mt-1 text-xs text-error">
                      {errors.address}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="lr-phone" className="block text-sm font-medium text-ink mb-1">
                    Celular (opcional)
                  </label>
                  <div className="flex items-center rounded-xl border border-border bg-base overflow-hidden">
                    <span className="px-3 py-2.5 font-mono text-xs text-ink-soft border-r border-border bg-surface">
                      +51
                    </span>
                    <input
                      id="lr-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={9}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, '').slice(0, 9));
                        clearFieldError('phone');
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'err-phone' : undefined}
                      className="w-full min-h-[44px] bg-transparent px-3.5 font-mono text-sm text-ink"
                    />
                  </div>
                  {errors.phone ? (
                    <p id="err-phone" className="mt-1 text-xs text-error">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="lr-email" className="block text-sm font-medium text-ink mb-1">
                    Correo electrónico <span className="text-error">*</span>
                  </label>
                  <input
                    id="lr-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 text-sm text-ink',
                      errors.email ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.email ? (
                    <p id="err-email" className="mt-1 text-xs text-error">
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2 space-y-3 pt-1">
                  <label className="inline-flex items-center gap-2.5 text-sm text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isMinor}
                      onChange={(e) => {
                        setIsMinor(e.target.checked);
                        clearFieldError('guardianName');
                      }}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>El consumidor es menor de edad</span>
                  </label>

                  {isMinor ? (
                    <div>
                      <label htmlFor="lr-guardianName" className="block text-sm font-medium text-ink mb-1">
                        Nombre del padre, madre o apoderado <span className="text-error">*</span>
                      </label>
                      <input
                        id="lr-guardianName"
                        type="text"
                        value={guardianName}
                        onChange={(e) => {
                          setGuardianName(e.target.value);
                          clearFieldError('guardianName');
                        }}
                        aria-invalid={Boolean(errors.guardianName)}
                        aria-describedby={errors.guardianName ? 'err-guardianName' : undefined}
                        className={cn(
                          'w-full min-h-[44px] rounded-xl border bg-base px-4 text-sm text-ink',
                          errors.guardianName ? 'border-error' : 'border-border',
                        )}
                      />
                      {errors.guardianName ? (
                        <p id="err-guardianName" className="mt-1 text-xs text-error">
                          {errors.guardianName}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>

            {/* 2. Bien contratado y tipo */}
            <Card className="p-6 sm:p-7 space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink border-b border-border pb-3">
                2. Identificación del bien contratado y detalle
              </h2>

              <fieldset className="space-y-2.5">
                <legend className="text-sm font-medium text-ink">
                  Tipo de registro <span className="text-error">*</span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={cn(
                      'rounded-2xl border p-4 cursor-pointer space-y-1',
                      kind === 'reclamo'
                        ? 'border-primary bg-primary/8 ring-2 ring-primary/20'
                        : 'border-border bg-base',
                    )}
                  >
                    <span className="flex items-center gap-2 font-display font-semibold text-ink">
                      <input
                        type="radio"
                        name="lr-kind"
                        value="reclamo"
                        checked={kind === 'reclamo'}
                        onChange={() => setKind('reclamo')}
                        className="h-4 w-4 accent-primary"
                      />
                      Reclamo
                    </span>
                    <span className="block text-xs text-ink-soft pl-6">
                      Disconformidad relacionada directamente con los productos o servicios contratados.
                    </span>
                  </label>

                  <label
                    className={cn(
                      'rounded-2xl border p-4 cursor-pointer space-y-1',
                      kind === 'queja'
                        ? 'border-primary bg-primary/8 ring-2 ring-primary/20'
                        : 'border-border bg-base',
                    )}
                  >
                    <span className="flex items-center gap-2 font-display font-semibold text-ink">
                      <input
                        type="radio"
                        name="lr-kind"
                        value="queja"
                        checked={kind === 'queja'}
                        onChange={() => setKind('queja')}
                        className="h-4 w-4 accent-primary"
                      />
                      Queja
                    </span>
                    <span className="block text-xs text-ink-soft pl-6">
                      Malestar o descontento respecto a la atención al público, ajeno al producto o servicio.
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="lr-itemType" className="block text-sm font-medium text-ink mb-1">
                    Bien contratado
                  </label>
                  <select
                    id="lr-itemType"
                    value={itemType}
                    onChange={(e) => setItemType(e.target.value as ComplaintItemType)}
                    className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 text-sm text-ink"
                  >
                    <option value="producto">Producto</option>
                    <option value="servicio">Servicio</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="lr-claimedAmountSoles" className="block text-sm font-medium text-ink mb-1">
                    Monto reclamado en S/ (opcional)
                  </label>
                  <input
                    id="lr-claimedAmountSoles"
                    type="text"
                    inputMode="decimal"
                    value={claimedAmountSoles}
                    onChange={(e) => {
                      setClaimedAmountSoles(e.target.value);
                      clearFieldError('claimedAmountSoles');
                    }}
                    placeholder="Ej. 85.00"
                    aria-invalid={Boolean(errors.claimedAmountSoles)}
                    aria-describedby={
                      errors.claimedAmountSoles ? 'err-claimedAmountSoles' : undefined
                    }
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 font-mono text-sm text-ink',
                      errors.claimedAmountSoles ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.claimedAmountSoles ? (
                    <p id="err-claimedAmountSoles" className="mt-1 text-xs text-error">
                      {errors.claimedAmountSoles}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="lr-itemDescription" className="block text-sm font-medium text-ink mb-1">
                    Descripción del producto o servicio <span className="text-error">*</span>
                  </label>
                  <input
                    id="lr-itemDescription"
                    type="text"
                    value={itemDescription}
                    onChange={(e) => {
                      setItemDescription(e.target.value);
                      clearFieldError('itemDescription');
                    }}
                    placeholder="Ej. Pedido LP-1001 · Baño + corte talla M"
                    aria-invalid={Boolean(errors.itemDescription)}
                    aria-describedby={errors.itemDescription ? 'err-itemDescription' : undefined}
                    className={cn(
                      'w-full min-h-[44px] rounded-xl border bg-base px-4 text-sm text-ink',
                      errors.itemDescription ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.itemDescription ? (
                    <p id="err-itemDescription" className="mt-1 text-xs text-error">
                      {errors.itemDescription}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="lr-detail" className="block text-sm font-medium text-ink">
                      Detalle del reclamo o queja <span className="text-error">*</span>
                    </label>
                    <span className="font-mono text-xs text-ink-soft">
                      {detail.length}/2000
                    </span>
                  </div>
                  <textarea
                    id="lr-detail"
                    rows={4}
                    maxLength={2000}
                    value={detail}
                    onChange={(e) => {
                      setDetail(e.target.value);
                      clearFieldError('detail');
                    }}
                    aria-invalid={Boolean(errors.detail)}
                    aria-describedby={errors.detail ? 'err-detail' : undefined}
                    className={cn(
                      'w-full rounded-xl border bg-base p-4 text-sm text-ink',
                      errors.detail ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.detail ? (
                    <p id="err-detail" className="mt-1 text-xs text-error">
                      {errors.detail}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="lr-consumerRequest" className="block text-sm font-medium text-ink">
                      Pedido concreto del consumidor <span className="text-error">*</span>
                    </label>
                    <span className="font-mono text-xs text-ink-soft">
                      {consumerRequest.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="lr-consumerRequest"
                    rows={3}
                    maxLength={1000}
                    value={consumerRequest}
                    onChange={(e) => {
                      setConsumerRequest(e.target.value);
                      clearFieldError('consumerRequest');
                    }}
                    aria-invalid={Boolean(errors.consumerRequest)}
                    aria-describedby={
                      errors.consumerRequest ? 'err-consumerRequest' : undefined
                    }
                    className={cn(
                      'w-full rounded-xl border bg-base p-4 text-sm text-ink',
                      errors.consumerRequest ? 'border-error' : 'border-border',
                    )}
                  />
                  {errors.consumerRequest ? (
                    <p id="err-consumerRequest" className="mt-1 text-xs text-error">
                      {errors.consumerRequest}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>

            {/* Aceptación */}
            <Card className="p-6 space-y-4">
              <label className="flex items-start gap-3 text-sm text-ink cursor-pointer">
                <input
                  id="lr-acceptedDataNotice"
                  type="checkbox"
                  checked={acceptedDataNotice}
                  onChange={(e) => {
                    setAcceptedDataNotice(e.target.checked);
                    clearFieldError('acceptedDataNotice');
                  }}
                  aria-invalid={Boolean(errors.acceptedDataNotice)}
                  aria-describedby={
                    errors.acceptedDataNotice ? 'err-acceptedDataNotice' : undefined
                  }
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span>
                  Declaro que los datos ingresados son verdaderos y autorizo su registro para atender esta solicitud en el entorno local de demostración.
                </span>
              </label>
              {errors.acceptedDataNotice ? (
                <p id="err-acceptedDataNotice" className="text-xs text-error">
                  {errors.acceptedDataNotice}
                </p>
              ) : null}

              <p className="text-xs text-ink-soft">
                Te responderemos dentro del plazo que establece la normativa vigente.
              </p>

              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Enviar hoja de reclamación
              </Button>
            </Card>
          </form>
        </div>
      </div>
    </section>
  );
}
