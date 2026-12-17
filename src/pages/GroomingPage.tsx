import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Dog,
  PawPrint,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BRAND } from '@/src/config/brand';
import { cn, formatDuration, formatSoles } from '@/src/lib/format';
import { formatLimaTime12h, getUpcomingLimaDates } from '@/src/lib/limaTime';
import {
  bookAppointment,
  getAvailableSlots,
  getGroomers,
  getGroomingServices,
  getHouseRules,
  getPetSizeOptions,
  getServicePrice,
  getWorkflowSteps,
  GroomingServiceError,
  listPetsByOwner,
  type AvailableSlot,
} from '@/src/services/groomingService';
import { useAuthStore } from '@/src/store/authStore';
import { useToastStore } from '@/src/store/toastStore';
import type { PaymentMethod, PetSize, SpeciesCode } from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ImageWithFallback } from '@/src/components/ui/ImageWithFallback';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

const STEPS = [
  { number: 1, label: 'Mascota' },
  { number: 2, label: 'Servicio' },
  { number: 3, label: 'Especialista' },
  { number: 4, label: 'Fecha y hora' },
  { number: 5, label: 'Contacto' },
  { number: 6, label: 'Confirmación' },
] as const;

const CARD_TONES = ['lila', 'durazno', 'menta', 'surface', 'base'] as const;

export default function GroomingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const showToast = useToastStore((state) => state.showToast);

  const services = getGroomingServices();
  const groomers = getGroomers();
  const sizeOptions = getPetSizeOptions();
  const workflowSteps = getWorkflowSteps();
  const houseRules = getHouseRules();

  const initialServiceSlug = searchParams.get('servicio');
  const initialSizeParam = searchParams.get('talla') as PetSize | null;

  const matchedInitialService = services.find((s) => s.slug === initialServiceSlug);
  const validInitialSize: PetSize =
    initialSizeParam && ['S', 'M', 'L', 'XL'].includes(initialSizeParam)
      ? initialSizeParam
      : 'M';

  const savedPets = useMemo(
    () => (authUser ? listPetsByOwner(authUser.id) : []),
    [authUser],
  );

  // Estado del reservador por pasos
  const [step, setStep] = useState<number>(1);
  const [selectedPetId, setSelectedPetId] = useState<string>('');
  const [petName, setPetName] = useState('');
  const [petSpecies, setPetSpecies] = useState<SpeciesCode>('dog');
  const [petBreed, setPetBreed] = useState('');
  const [selectedSize, setSelectedSize] = useState<PetSize>(validInitialSize);
  const [serviceId, setServiceId] = useState<string>(
    matchedInitialService?.id ?? services[0]?.id ?? '',
  );
  const [groomerChoice, setGroomerChoice] = useState<string>('any');
  const [selectedDateKey, setSelectedDateKey] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [customerName, setCustomerName] = useState(authUser?.name ?? '');
  const [contactPhone, setContactPhone] = useState(authUser?.phone ?? '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yape');

  const [stepError, setStepError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Limpiar slot al cambiar servicio, talla o groomer
  useEffect(() => {
    setSelectedSlot(null);
  }, [serviceId, selectedSize, groomerChoice]);

  const upcomingDays = useMemo(() => {
    const days = getUpcomingLimaDates(14);
    const preferredGroomer = groomerChoice === 'any' ? undefined : groomerChoice;
    return days.map((d) => {
      const slots = getAvailableSlots(serviceId, selectedSize, d.dateKey, preferredGroomer);
      return {
        ...d,
        slots,
        hasSlots: slots.length > 0,
      };
    });
  }, [serviceId, selectedSize, groomerChoice]);

  // Elegir automáticamente el primer día con cupo disponible si el actual no tiene
  useEffect(() => {
    const current = upcomingDays.find((d) => d.dateKey === selectedDateKey);
    if (!current || !current.hasSlots) {
      const firstOpen = upcomingDays.find((d) => d.hasSlots);
      setSelectedDateKey(firstOpen?.dateKey ?? '');
      setSelectedSlot(null);
    }
  }, [upcomingDays, selectedDateKey]);

  const activeDayEntry = upcomingDays.find((d) => d.dateKey === selectedDateKey);
  const activeSlots = activeDayEntry?.slots ?? [];

  // Si elige "el primero disponible", agrupamos por hora de inicio para no duplicar botones idénticos
  const displaySlots = useMemo(() => {
    if (groomerChoice !== 'any') return activeSlots;
    const byTime = new Map<string, AvailableSlot>();
    for (const slot of activeSlots) {
      if (!byTime.has(slot.startsAt)) {
        byTime.set(slot.startsAt, slot);
      }
    }
    return Array.from(byTime.values());
  }, [activeSlots, groomerChoice]);

  const selectedService = services.find((s) => s.id === serviceId) ?? services[0];
  const selectedPrice = getServicePrice(selectedService.id, selectedSize);
  const totalCents = selectedPrice?.priceCents ?? 0;
  const depositCents = Math.ceil(totalCents * 0.3);
  const lowestPriceForSize = Math.min(
    ...services.map((s) => getServicePrice(s.id, selectedSize)?.priceCents ?? 99999),
  );
  const selectedPaymentInfo =
    BRAND.demoPayments.find((p) => p.method.toLowerCase() === paymentMethod) ??
    BRAND.demoPayments[0];

  const handleSelectSavedPet = (petId: string) => {
    setStepError(null);
    if (!petId) {
      setSelectedPetId('');
      return;
    }
    const pet = savedPets.find((p) => p.id === petId);
    if (!pet) return;
    setSelectedPetId(pet.id);
    setPetName(pet.name);
    setPetSpecies(pet.species);
    setPetBreed(pet.breed);
    setSelectedSize(pet.size);
    if (pet.careNotes && !notes) {
      setNotes(pet.careNotes);
    }
  };

  const handleQuickSelectService = (id: string) => {
    setServiceId(id);
    setStep(3);
    setStepError(null);
    document.getElementById('booking-wizard')?.scrollIntoView({ behavior: 'smooth' });
  };

  const goToNextStep = () => {
    setStepError(null);
    setBookingError(null);

    if (step === 1) {
      if (petName.trim().length < 1) {
        setStepError('Ingresa el nombre de tu mascota.');
        return;
      }
      if (petBreed.trim().length < 2) {
        setStepError('Indica la raza o si es mestizo (mínimo 2 caracteres).');
        return;
      }
    }

    if (step === 2 && !selectedService) {
      setStepError('Elige un servicio de grooming.');
      return;
    }

    if (step === 4 && !selectedSlot) {
      setStepError('Selecciona un día y horario disponible para continuar.');
      return;
    }

    if (step === 5) {
      if (customerName.trim().length < 2) {
        setStepError('Ingresa tu nombre completo (mínimo 2 caracteres).');
        return;
      }
      if (!/^9\d{8}$/.test(contactPhone.trim())) {
        setStepError('Ingresa un celular peruano de 9 dígitos que empiece en 9.');
        return;
      }
    }

    setStep((prev) => Math.min(6, prev + 1));
  };

  const goToPrevStep = () => {
    setStepError(null);
    setBookingError(null);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleConfirmBooking = () => {
    if (!selectedSlot) {
      setBookingError('Elige nuevamente un horario disponible.');
      setStep(4);
      return;
    }

    setBookingError(null);
    setIsSubmitting(true);

    try {
      const appointment = bookAppointment({
        ownerId: authUser?.id,
        petId: selectedPetId || undefined,
        customerName,
        contactPhone,
        petName,
        petSpecies,
        petBreed,
        size: selectedSize,
        serviceId: selectedService.id,
        groomerId: selectedSlot.groomerId,
        startsAt: selectedSlot.startsAt,
        paymentMethod,
        notes,
      });

      showToast(`Cita ${appointment.code} reservada por 120 minutos.`, 'success');
      navigate(`/cita/${appointment.code}`);
    } catch (error) {
      if (error instanceof GroomingServiceError) {
        setBookingError(error.message);
        showToast(error.message, 'warning');
        if (error.code === 'slot_taken' || error.code === 'slot_not_available') {
          setSelectedSlot(null);
          setStep(4);
        }
      } else {
        setBookingError('No pudimos confirmar tu cita. Intenta nuevamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-base">
      {/* Hero breve de Grooming */}
      <section className="border-b border-border/70 bg-lila/25 py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8 space-y-4">
              <SectionLabel index="05" label="Estudio de grooming" />
              <h1
                className="font-display font-semibold text-ink"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Baños sin apuros, cero jaulas y reserva en minutos.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-ink-soft leading-relaxed">
                Cada cita se atiende en hora de Lima (UTC-5) con agua temperada, secado manual de bajo ruido y un solo especialista de principio a fin.
              </p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <div className="inline-flex flex-col items-start md:items-end rounded-2xl border border-border bg-surface px-5 py-4 shadow-[var(--shadow-soft)]">
                <span className="font-mono text-xs text-ink-soft">
                  Talla {selectedSize} · servicios desde
                </span>
                <span className="font-display text-3xl font-bold text-ink tabular-nums">
                  {formatSoles(lowestPriceForSize)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Selector de talla + Tarjetas de servicios */}
      <section className="py-12 sm:py-16 border-b border-border/70 bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                1. Calcula precio y duración según su talla
              </h2>
              <p className="text-sm text-ink-soft">
                Al cambiar de talla se actualizan todas las tarifas y tiempos estimados en salón.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Talla de mascota para consultar tarifas"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
            >
              {sizeOptions.map((opt) => {
                const active = selectedSize === opt.size;
                return (
                  <button
                    key={opt.size}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedSize(opt.size)}
                    className={cn(
                      'min-h-[48px] rounded-2xl border px-3.5 py-2 text-left transition-colors cursor-pointer',
                      active
                        ? 'border-primary bg-primary text-white shadow-xs'
                        : 'border-border bg-base text-ink hover:border-primary/45',
                    )}
                  >
                    <span className="block text-xs font-semibold">
                      {opt.label} ({opt.size})
                    </span>
                    <span
                      className={cn(
                        'block font-mono text-[11px]',
                        active ? 'text-white/85' : 'text-ink-soft',
                      )}
                    >
                      {opt.range}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv, idx) => {
              const priceEntry = getServicePrice(srv.id, selectedSize);
              const isSelected = srv.id === serviceId;
              const tone = CARD_TONES[idx % CARD_TONES.length];

              return (
                <Card
                  key={srv.id}
                  tone={tone}
                  className={cn(
                    'flex flex-col justify-between p-6 transition-all',
                    isSelected && 'ring-2 ring-primary border-primary',
                  )}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {srv.name}
                      </h3>
                      <Pill variant="neutral">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDuration(priceEntry?.durationMin ?? 60)}
                      </Pill>
                    </div>

                    <p className="font-display text-3xl font-bold text-ink tabular-nums">
                      {formatSoles(priceEntry?.priceCents ?? 0)}
                    </p>

                    <p className="text-sm text-ink-soft leading-relaxed">
                      {srv.description}
                    </p>

                    <ul className="space-y-1.5 border-t border-ink/10 pt-3 text-xs text-ink">
                      {srv.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5">
                    <Button
                      variant={isSelected ? 'secondary' : 'outline'}
                      className="w-full"
                      onClick={() => handleQuickSelectService(srv.id)}
                    >
                      {isSelected ? 'Elegido · ir a horarios' : 'Elegir este servicio'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reserva en 6 pasos */}
      <section id="booking-wizard" className="py-12 sm:py-16 border-b border-border/70">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <div className="mb-8 space-y-2">
            <SectionLabel index="AGENDA" label="Reserva paso a paso" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Agenda tu turno en el estudio
            </h2>
          </div>

          {/* Indicador de progreso */}
          <nav aria-label="Pasos de reserva" className="mb-8">
            <ol className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {STEPS.map((item) => {
                const isCurrent = item.number === step;
                const isDone = item.number < step;
                return (
                  <li
                    key={item.number}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cn(
                      'rounded-2xl border px-3 py-2.5 text-left transition-colors',
                      isCurrent
                        ? 'border-primary bg-primary text-white'
                        : isDone
                          ? 'border-primary/40 bg-lila/35 text-ink'
                          : 'border-border bg-surface text-ink-soft',
                    )}
                  >
                    <span className="block font-mono text-[11px] opacity-80">
                      0{item.number}
                    </span>
                    <span className="block text-xs font-semibold truncate">
                      {item.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Contenido del paso activo */}
            <div className="lg:col-span-8">
              <Card className="p-6 sm:p-8 space-y-6">
                {bookingError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-error/40 bg-error/10 p-4 text-sm text-error"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{bookingError}</p>
                  </div>
                ) : null}

                {stepError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-error/40 bg-error/10 p-4 text-sm text-error"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{stepError}</p>
                  </div>
                ) : null}

                {/* PASO 1: MASCOTA */}
                {step === 1 ? (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        ¿Para quién reservamos?
                      </h3>
                      <p className="mt-1 text-sm text-ink-soft">
                        Cuéntanos sus datos para calcular el tiempo justo en mesa.
                      </p>
                    </div>

                    {savedPets.length > 0 ? (
                      <div className="space-y-2.5">
                        <p className="font-mono text-xs text-ink-soft">
                          Tus mascotas guardadas ({authUser?.name}):
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          {savedPets.map((pet) => {
                            const active = selectedPetId === pet.id;
                            return (
                              <button
                                key={pet.id}
                                type="button"
                                onClick={() => handleSelectSavedPet(pet.id)}
                                className={cn(
                                  'inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium cursor-pointer transition-colors',
                                  active
                                    ? 'border-primary bg-primary text-white'
                                    : 'border-border bg-base text-ink hover:border-primary/45',
                                )}
                              >
                                <PawPrint className="h-3.5 w-3.5" aria-hidden="true" />
                                {pet.name} ({pet.size})
                              </button>
                            );
                          })}
                          {selectedPetId ? (
                            <button
                              type="button"
                              onClick={() => handleSelectSavedPet('')}
                              className="inline-flex min-h-[44px] items-center rounded-full border border-border px-4 py-2 text-xs font-mono text-ink-soft hover:text-ink cursor-pointer"
                            >
                              Otra mascota
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="groom-pet-name"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Nombre de tu mascota <span className="text-error">*</span>
                        </label>
                        <input
                          id="groom-pet-name"
                          type="text"
                          value={petName}
                          onChange={(e) => {
                            setPetName(e.target.value);
                            setStepError(null);
                          }}
                          placeholder="Ej. Milo"
                          className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="groom-pet-species"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Especie
                        </label>
                        <select
                          id="groom-pet-species"
                          value={petSpecies}
                          onChange={(e) => setPetSpecies(e.target.value as SpeciesCode)}
                          className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35"
                        >
                          <option value="dog">Perro</option>
                          <option value="cat">Gato</option>
                          <option value="small">Mascota pequeña</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="groom-pet-breed"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Raza o mestizo <span className="text-error">*</span>
                        </label>
                        <input
                          id="groom-pet-breed"
                          type="text"
                          value={petBreed}
                          onChange={(e) => {
                            setPetBreed(e.target.value);
                            setStepError(null);
                          }}
                          placeholder="Ej. Poodle, mestizo mediano..."
                          className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="groom-pet-size"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Talla aproximada
                        </label>
                        <select
                          id="groom-pet-size"
                          value={selectedSize}
                          onChange={(e) => setSelectedSize(e.target.value as PetSize)}
                          className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35"
                        >
                          {sizeOptions.map((opt) => (
                            <option key={opt.size} value={opt.size}>
                              {opt.label} ({opt.size}) — {opt.range}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* PASO 2: SERVICIO */}
                {step === 2 ? (
                  <fieldset className="space-y-4">
                    <legend className="font-display text-xl font-semibold text-ink">
                      Elige el servicio para {petName || 'tu engreído'} (talla {selectedSize})
                    </legend>
                    <div className="space-y-3">
                      {services.map((srv) => {
                        const p = getServicePrice(srv.id, selectedSize);
                        const active = srv.id === serviceId;
                        return (
                          <label
                            key={srv.id}
                            className={cn(
                              'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 cursor-pointer transition-colors',
                              active
                                ? 'border-primary bg-primary/8 ring-2 ring-primary/25'
                                : 'border-border bg-base hover:border-primary/40',
                            )}
                          >
                            <span className="flex items-start gap-3">
                              <input
                                type="radio"
                                name="grooming-service"
                                value={srv.id}
                                checked={active}
                                onChange={() => setServiceId(srv.id)}
                                className="mt-1 h-4 w-4 accent-primary"
                              />
                              <span>
                                <span className="block font-display text-base font-semibold text-ink">
                                  {srv.name}
                                </span>
                                <span className="block text-xs sm:text-sm text-ink-soft">
                                  {srv.summary}
                                </span>
                              </span>
                            </span>
                            <span className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-7 sm:pl-0">
                              <span className="font-display text-lg font-bold text-ink tabular-nums">
                                {formatSoles(p?.priceCents ?? 0)}
                              </span>
                              <span className="font-mono text-xs text-ink-soft">
                                {formatDuration(p?.durationMin ?? 60)}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ) : null}

                {/* PASO 3: GROOMER */}
                {step === 3 ? (
                  <fieldset className="space-y-4">
                    <legend className="font-display text-xl font-semibold text-ink">
                      Elige especialista
                    </legend>
                    <p className="text-sm text-ink-soft">
                      Puedes elegir a tu groomer habitual o ver todos los horarios disponibles juntos.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label
                        className={cn(
                          'flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors sm:col-span-2',
                          groomerChoice === 'any'
                            ? 'border-primary bg-primary/8 ring-2 ring-primary/25'
                            : 'border-border bg-base hover:border-primary/40',
                        )}
                      >
                        <input
                          type="radio"
                          name="groomer-choice"
                          value="any"
                          checked={groomerChoice === 'any'}
                          onChange={() => setGroomerChoice('any')}
                          className="mt-1 h-4 w-4 accent-primary"
                        />
                        <div>
                          <span className="flex items-center gap-2 font-display text-base font-semibold text-ink">
                            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                            El primero disponible
                          </span>
                          <span className="block text-xs sm:text-sm text-ink-soft">
                            Mostramos todos los horarios libres de Camila, Diego y Valeria.
                          </span>
                        </div>
                      </label>

                      {groomers.map((g) => {
                        const active = groomerChoice === g.id;
                        return (
                          <label
                            key={g.id}
                            className={cn(
                              'flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors',
                              active
                                ? 'border-primary bg-primary/8 ring-2 ring-primary/25'
                                : 'border-border bg-base hover:border-primary/40',
                            )}
                          >
                            <input
                              type="radio"
                              name="groomer-choice"
                              value={g.id}
                              checked={active}
                              onChange={() => setGroomerChoice(g.id)}
                              className="mt-1 h-4 w-4 accent-primary"
                            />
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border">
                                <ImageWithFallback
                                  src={g.photoUrl}
                                  alt={g.name}
                                  fallbackLabel={g.name.split(' ')[0]}
                                  pastel={g.pastel}
                                  variant="team"
                                />
                              </div>
                              <div className="min-w-0">
                                <span className="block font-display text-base font-semibold text-ink">
                                  {g.name}
                                </span>
                                <span className="block font-mono text-[11px] text-primary">
                                  {g.role}
                                </span>
                                <span className="mt-1 block text-xs text-ink-soft">
                                  {g.bio}
                                </span>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ) : null}

                {/* PASO 4: FECHA Y HORA (14 días en hora de Lima) */}
                {step === 4 ? (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-ink">
                          Fecha y horario disponible
                        </h3>
                        <p className="text-xs sm:text-sm text-ink-soft">
                          Todos los turnos se muestran en <strong className="text-ink">hora de Lima (UTC-5)</strong>.
                        </p>
                      </div>
                      <Pill variant="lila">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Próximos 14 días
                      </Pill>
                    </div>

                    {/* Días */}
                    <div role="radiogroup" aria-label="Seleccionar fecha" className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                      {upcomingDays.map((day) => {
                        const active = day.dateKey === selectedDateKey;
                        return (
                          <button
                            key={day.dateKey}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={!day.hasSlots}
                            onClick={() => {
                              setSelectedDateKey(day.dateKey);
                              setSelectedSlot(null);
                              setStepError(null);
                            }}
                            className={cn(
                              'min-h-[56px] rounded-2xl border p-2 text-center transition-colors',
                              !day.hasSlots
                                ? 'border-border/60 bg-base/50 text-ink-soft/45 cursor-not-allowed line-through'
                                : active
                                  ? 'border-primary bg-primary text-white cursor-pointer'
                                  : 'border-border bg-base text-ink hover:border-primary/45 cursor-pointer',
                            )}
                          >
                            <span className="block font-mono text-[11px] uppercase">
                              {day.weekdayShort}
                            </span>
                            <span className="block font-display text-base font-semibold">
                              {day.dayNum} {day.monthShort}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Horarios */}
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-ink">
                        Horarios libres {activeDayEntry ? `para ${activeDayEntry.label}` : ''} (hora de Lima):
                      </p>

                      {displaySlots.length === 0 ? (
                        <div className="rounded-2xl border border-border bg-base p-5 text-sm text-ink-soft">
                          No quedan cupos disponibles ese día con los filtros actuales. Prueba otra fecha o cambia a «El primero disponible».
                        </div>
                      ) : (
                        <div
                          role="radiogroup"
                          aria-label="Horarios disponibles"
                          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5"
                        >
                          {displaySlots.map((slot) => {
                            const selected =
                              selectedSlot?.startsAt === slot.startsAt &&
                              selectedSlot?.groomerId === slot.groomerId;
                            return (
                              <button
                                key={`${slot.groomerId}-${slot.startsAt}`}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => {
                                  setSelectedSlot(slot);
                                  setStepError(null);
                                }}
                                className={cn(
                                  'min-h-[48px] rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer',
                                  selected
                                    ? 'border-primary bg-primary text-white ring-2 ring-primary/30'
                                    : 'border-border bg-base text-ink hover:border-primary/45',
                                )}
                              >
                                <span className="block font-mono text-sm font-semibold tabular-nums">
                                  {formatLimaTime12h(slot.startsAt)}
                                </span>
                                <span
                                  className={cn(
                                    'block text-[11px] truncate',
                                    selected ? 'text-white/85' : 'text-ink-soft',
                                  )}
                                >
                                  {slot.groomerName.split(' ')[0]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* PASO 5: CONTACTO */}
                {step === 5 ? (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        Datos de contacto
                      </h3>
                      <p className="text-sm text-ink-soft">
                        Para avisarte apenas tu engreído esté listo para recoger.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="groom-customer-name"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Tu nombre completo <span className="text-error">*</span>
                        </label>
                        <input
                          id="groom-customer-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            setStepError(null);
                          }}
                          placeholder="Ej. Lucía Fernández"
                          className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="groom-contact-phone"
                          className="block text-sm font-medium text-ink mb-1.5"
                        >
                          Celular (Perú) <span className="text-error">*</span>
                        </label>
                        <div className="flex items-center rounded-xl border border-border bg-base overflow-hidden focus-within:ring-2 focus-within:ring-primary/35">
                          <span className="px-3.5 py-2.5 font-mono text-xs font-medium text-ink-soft border-r border-border bg-surface select-none">
                            +51
                          </span>
                          <input
                            id="groom-contact-phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={9}
                            value={contactPhone}
                            onChange={(e) => {
                              setContactPhone(e.target.value.replace(/\D/g, '').slice(0, 9));
                              setStepError(null);
                            }}
                            placeholder="999888777"
                            className="w-full min-h-[44px] bg-transparent px-3.5 py-2.5 font-mono text-sm text-ink focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="groom-notes"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Preferencias o notas para el groomer (opcional)
                      </label>
                      <textarea
                        id="groom-notes"
                        rows={3}
                        maxLength={400}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ej. Le da cosquillas en las patitas o prefiere secado suave. No incluyas datos médicos."
                        className="w-full rounded-xl border border-border bg-base px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/35"
                      />
                    </div>
                  </div>
                ) : null}

                {/* PASO 6: ADELANTO Y CONFIRMACIÓN */}
                {step === 6 ? (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        Adelanto del 30 % y confirmación
                      </h3>
                      <p className="mt-1 text-sm text-ink-soft">
                        Al confirmar reservamos tu turno por 120 minutos para que subas tu captura demo por Yape o Plin. El saldo restante se abona al recoger.
                      </p>
                    </div>

                    <fieldset className="space-y-3">
                      <legend className="text-sm font-medium text-ink">
                        Medio de adelanto (demo):
                      </legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(['yape', 'plin'] as const).map((method) => {
                          const selected = paymentMethod === method;
                          return (
                            <label
                              key={method}
                              className={cn(
                                'flex items-center justify-between gap-3 rounded-2xl border p-4 cursor-pointer min-h-[56px]',
                                selected
                                  ? 'border-primary bg-primary/8 ring-2 ring-primary/25'
                                  : 'border-border bg-base',
                              )}
                            >
                              <span className="flex items-center gap-3">
                                <input
                                  type="radio"
                                  name="groom-payment-method"
                                  value={method}
                                  checked={selected}
                                  onChange={() => setPaymentMethod(method)}
                                  className="h-4 w-4 accent-primary"
                                />
                                <span className="font-display text-base font-semibold text-ink uppercase">
                                  {method}
                                </span>
                              </span>
                              <Smartphone className="h-4 w-4 text-primary" aria-hidden="true" />
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="rounded-2xl border border-border bg-base p-4 sm:p-5 grid gap-5 sm:grid-cols-[120px_1fr] items-center">
                      <div className="mx-auto sm:mx-0 flex h-28 w-28 flex-col items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-surface p-2 text-center">
                        <QrCode className="h-12 w-12 text-ink" aria-hidden="true" />
                        <span className="mt-1 font-mono text-[10px] text-ink-soft">
                          QR {selectedPaymentInfo.method} Demo
                        </span>
                      </div>
                      <div className="space-y-1.5 text-sm">
                        <p>
                          <span className="text-ink-soft">Adelanto requerido (30 %):</span>{' '}
                          <strong className="font-display text-lg text-ink tabular-nums">
                            {formatSoles(depositCents)}
                          </strong>
                        </p>
                        <p>
                          <span className="text-ink-soft">Número demo:</span>{' '}
                          <strong className="font-mono text-ink">{selectedPaymentInfo.number}</strong> ·{' '}
                          <span className="font-medium text-ink">{selectedPaymentInfo.holder}</span>
                        </p>
                        <p className="text-xs text-ink-soft">
                          Saldo en estudio al finalizar: {formatSoles(totalCents - depositCents)}.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Botonera inferior */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  {step > 1 ? (
                    <Button variant="outline" onClick={goToPrevStep} disabled={isSubmitting}>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Atrás
                    </Button>
                  ) : (
                    <span />
                  )}

                  {step < 6 ? (
                    <Button onClick={goToNextStep}>
                      Continuar
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      onClick={handleConfirmBooking}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Reservando turno...' : 'Confirmar reserva'}
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </Card>
            </div>

            {/* Resumen lateral de la cita */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <Card className="p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    Resumen de reserva
                  </h3>
                  <Dog className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-soft">Mascota</dt>
                    <dd className="font-medium text-ink text-right">
                      {petName ? `${petName} (${selectedSize})` : `Talla ${selectedSize}`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-soft">Servicio</dt>
                    <dd className="font-medium text-ink text-right">{selectedService.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-soft">Duración aprox.</dt>
                    <dd className="font-mono text-xs text-ink">
                      {formatDuration(selectedPrice?.durationMin ?? 60)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-soft">Especialista</dt>
                    <dd className="font-medium text-ink text-right">
                      {selectedSlot
                        ? selectedSlot.groomerName
                        : groomerChoice === 'any'
                          ? 'Primero disponible'
                          : groomers.find((g) => g.id === groomerChoice)?.name ?? '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-soft">Turno (Lima)</dt>
                    <dd className="font-mono text-xs text-ink text-right">
                      {selectedSlot
                        ? `${selectedDateKey} · ${formatLimaTime12h(selectedSlot.startsAt)}`
                        : 'Por elegir'}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2 border-t border-border pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">Total servicio</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatSoles(totalCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-ink">Adelanto hoy (30 %)</span>
                    <span className="font-display text-2xl font-bold text-primary tabular-nums">
                      {formatSoles(depositCents)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl bg-base p-3 text-xs text-ink-soft">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Sin tarjetas ni cobros reales. Tu turno queda retenido 120 minutos al confirmar.
                  </span>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Línea de tiempo: Un baño de principio a fin */}
      <section className="py-12 sm:py-16 border-b border-border/70 bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <SectionLabel index="FLUJO" label="En el estudio" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Un baño de principio a fin
            </h2>
            <p className="text-sm sm:text-base text-ink-soft">
              Así transcurre una cita promedio cuando nos dejas a tu engreído en Miraflores.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((stepItem) => (
              <Card key={stepItem.step} tone="base" className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-primary">
                    [{stepItem.step}]
                  </span>
                  <span className="font-mono text-xs text-ink-soft">
                    {stepItem.time}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {stepItem.title}
                </h3>
                <p className="text-sm text-ink-soft leading-relaxed">
                  {stepItem.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Reglas de la casa tipo nota pegada */}
      <section className="py-12 sm:py-16 bg-base">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <div className="mx-auto max-w-3xl relative rounded-[24px] border border-border bg-surface p-7 sm:p-10 shadow-[var(--shadow-lift)] lg:-rotate-[0.6deg]">
            <span
              aria-hidden="true"
              className="absolute right-6 top-6 flex h-5 w-5 items-center justify-center rounded-full bg-sun shadow-sm ring-2 ring-ink/10"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
            </span>

            <div className="space-y-2 border-b border-border pb-5">
              <SectionLabel index="ESTUDIO" label="Reglas de la casa" />
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Nuestro compromiso de manejo tranquilo
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {houseRules.map((rule) => (
                <div key={rule.number} className="rounded-2xl border border-border/80 bg-base p-4 space-y-1.5">
                  <span className="font-mono text-xs font-semibold text-primary">
                    {rule.number}
                  </span>
                  <h3 className="font-display text-base font-semibold text-ink">
                    {rule.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
                    {rule.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                Firmado por Camila, Diego y Valeria
              </span>
              <span className="font-mono">Luvox Pet · Lima</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
