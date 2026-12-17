import { z } from 'zod';
import {
  createSeedGroomerTimeOff,
  DEMO_PET_PROFILE,
  DEMO_PET_PROFILES,
  GROOMER_HOURS,
  GROOMERS,
  GROOMING_PRICES,
  GROOMING_SERVICES,
  HOUSE_RULES,
  PET_SIZE_OPTIONS,
  WORKFLOW_STEPS,
} from '@/src/data/grooming';
import {
  getLimaParts,
  minutesToHHMM,
  parseLimaDateTime,
  timeHHMMToMinutes,
  toLimaIsoString,
} from '@/src/lib/limaTime';
import { getAppMode } from '@/src/lib/mode';
import { getLocalDb, saveLocalDb } from '@/src/services/localDb';
import type {
  Appointment,
  DemoPetProfile,
  Groomer,
  GroomingPrice,
  GroomingService,
  PaymentMethod,
  Pet,
  PetSize,
  SpeciesCode,
} from '@/src/types/domain';

const MIN_LEAD_MINUTES = 120;
const SLOT_STEP_MINUTES = 30;
const APPOINTMENT_HOLD_MINUTES = 120;
const DEPOSIT_RATE = 0.3;

const ALLOWED_PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PROOF_BYTES = 3 * 1024 * 1024;

export type GroomingErrorCode =
  | 'service_not_available'
  | 'slot_not_available'
  | 'slot_taken'
  | 'invalid_input';

export class GroomingServiceError extends Error {
  readonly code: GroomingErrorCode;

  constructor(code: GroomingErrorCode, message: string) {
    super(message);
    this.name = 'GroomingServiceError';
    this.code = code;
  }
}

export interface AvailableSlot {
  groomerId: string;
  groomerName: string;
  startsAt: string;
  endsAt: string;
}

export interface BookAppointmentInput {
  ownerId?: string;
  petId?: string;
  customerName: string;
  contactPhone: string;
  petName: string;
  petSpecies: SpeciesCode;
  petBreed: string;
  size: PetSize;
  serviceId: string;
  groomerId: string;
  startsAt: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export const bookingInputSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre completo (mínimo 2 caracteres).')
    .max(100, 'El nombre no puede superar los 100 caracteres.'),
  contactPhone: z
    .string()
    .trim()
    .regex(/^9\d{8}$/, 'Ingresa un celular peruano de 9 dígitos que empiece en 9.')
    .transform((digits) => `+51${digits}`),
  petName: z
    .string()
    .trim()
    .min(1, 'Ingresa el nombre de tu mascota.')
    .max(60, 'El nombre de la mascota no debe superar los 60 caracteres.'),
  petSpecies: z.enum(['dog', 'cat', 'small']),
  petBreed: z
    .string()
    .trim()
    .min(2, 'Indica la raza o mestizo.')
    .max(80, 'La raza no debe superar los 80 caracteres.'),
  size: z.enum(['S', 'M', 'L', 'XL']),
  serviceId: z.string().trim().min(1, 'Selecciona un servicio.'),
  groomerId: z.string().trim().min(1, 'Selecciona un especialista.'),
  startsAt: z.string().trim().min(1, 'Elige fecha y horario.'),
  paymentMethod: z.enum(['yape', 'plin'], {
    error: 'Elige Yape o Plin para el adelanto.',
  }),
  notes: z
    .string()
    .trim()
    .max(400, 'Las indicaciones no deben superar los 400 caracteres.')
    .optional()
    .transform((val) => val ?? ''),
});

export const petInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresa el nombre de tu mascota.')
    .max(60, 'Máximo 60 caracteres.'),
  species: z.enum(['dog', 'cat', 'small']),
  breed: z
    .string()
    .trim()
    .min(2, 'Indica la raza o tipo.')
    .max(80, 'Máximo 80 caracteres.'),
  size: z.enum(['S', 'M', 'L', 'XL']),
  coat: z
    .string()
    .trim()
    .min(2, 'Describe brevemente el pelaje.')
    .max(100, 'Máximo 100 caracteres.'),
  birthdate: z.string().trim().max(20).optional().transform((v) => v ?? ''),
  careNotes: z
    .string()
    .trim()
    .max(500, 'Las notas de cuidado no pueden superar los 500 caracteres.')
    .optional()
    .transform((v) => v ?? ''),
  groomEveryWeeks: z
    .number()
    .int()
    .min(1, 'Mínimo 1 semana.')
    .max(26, 'Máximo 26 semanas.'),
});

function hasOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && aEnd > bStart;
}

function isActiveAppointmentStatus(status: Appointment['status']): boolean {
  return status !== 'cancelled' && status !== 'no_show';
}

export function getGroomingServices(): GroomingService[] {
  const mode = getAppMode();
  const list = mode === 'system' ? GROOMING_SERVICES : GROOMING_SERVICES;
  return [...list]
    .filter((s) => s.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getHomeGroomingServices(): GroomingService[] {
  return getGroomingServices().filter((service) => service.featuredOnHome).slice(0, 4);
}

export function getServicePrice(serviceId: string, size: PetSize): GroomingPrice | undefined {
  return GROOMING_PRICES.find((p) => p.serviceId === serviceId && p.size === size);
}

export function getGroomers(): Groomer[] {
  const mode = getAppMode();
  const list = mode === 'system' ? GROOMERS : GROOMERS;
  return list.filter((g) => g.isActive);
}

export function getPetSizeOptions() {
  return PET_SIZE_OPTIONS;
}

export function getWorkflowSteps() {
  return WORKFLOW_STEPS;
}

export function getDemoPetProfile(): DemoPetProfile {
  return DEMO_PET_PROFILE;
}

export function getDemoPetProfiles(): DemoPetProfile[] {
  return DEMO_PET_PROFILES;
}

export function getHouseRules() {
  return HOUSE_RULES;
}

export function getAvailableSlots(
  serviceId: string,
  size: PetSize,
  dateKey: string,
  groomerId?: string,
): AvailableSlot[] {
  const service = GROOMING_SERVICES.find((s) => s.id === serviceId && s.isActive);
  const priceEntry = getServicePrice(serviceId, size);
  if (!service || !priceEntry) {
    return [];
  }

  const nowMs = Date.now();
  const minStartMs = nowMs + MIN_LEAD_MINUTES * 60 * 1000;
  const durationMin = priceEntry.durationMin;

  const middayMs = parseLimaDateTime(dateKey, '12:00');
  if (!Number.isFinite(middayMs)) {
    return [];
  }
  const { weekday } = getLimaParts(middayMs);

  const db = getLocalDb();
  const activeAppointments = db.appointments.filter((a) =>
    isActiveAppointmentStatus(a.status),
  );
  const timeOffBlocks = createSeedGroomerTimeOff(nowMs);

  const candidateGroomers = groomerId
    ? GROOMERS.filter((g) => g.id === groomerId && g.isActive)
    : GROOMERS.filter((g) => g.isActive);

  const slots: AvailableSlot[] = [];

  for (const groomer of candidateGroomers) {
    const shift = GROOMER_HOURS.find(
      (h) => h.groomerId === groomer.id && h.weekday === weekday,
    );
    if (!shift) continue;

    const shiftStartMin = timeHHMMToMinutes(shift.startTime);
    const shiftEndMin = timeHHMMToMinutes(shift.endTime);

    const groomerTimeOff = timeOffBlocks.filter((t) => t.groomerId === groomer.id);
    const groomerAppointments = activeAppointments.filter((a) => a.groomerId === groomer.id);

    for (let m = shiftStartMin; m + durationMin <= shiftEndMin; m += SLOT_STEP_MINUTES) {
      const slotStartMs = parseLimaDateTime(dateKey, minutesToHHMM(m));
      const slotEndMs = slotStartMs + durationMin * 60 * 1000;

      if (slotStartMs < minStartMs) continue;

      const blockedByTimeOff = groomerTimeOff.some((block) =>
        hasOverlap(slotStartMs, slotEndMs, Date.parse(block.startsAt), Date.parse(block.endsAt)),
      );
      if (blockedByTimeOff) continue;

      const blockedByAppointment = groomerAppointments.some((appt) =>
        hasOverlap(slotStartMs, slotEndMs, Date.parse(appt.startsAt), Date.parse(appt.endsAt)),
      );
      if (blockedByAppointment) continue;

      slots.push({
        groomerId: groomer.id,
        groomerName: groomer.name,
        startsAt: toLimaIsoString(slotStartMs),
        endsAt: toLimaIsoString(slotEndMs),
      });
    }
  }

  return slots.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

export function bookAppointment(input: BookAppointmentInput): Appointment {
  const parsed = bookingInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new GroomingServiceError(
      'invalid_input',
      firstIssue?.message ?? 'Revisa los datos de la reserva.',
    );
  }

  const data = parsed.data;
  const service = GROOMING_SERVICES.find((s) => s.id === data.serviceId && s.isActive);
  const priceEntry = getServicePrice(data.serviceId, data.size);
  if (!service || !priceEntry) {
    throw new GroomingServiceError(
      'service_not_available',
      'El servicio elegido no está disponible en este momento.',
    );
  }

  const groomer = GROOMERS.find((g) => g.id === data.groomerId && g.isActive);
  if (!groomer) {
    throw new GroomingServiceError(
      'slot_not_available',
      'El especialista seleccionado no está disponible.',
    );
  }

  const slotStartMs = Date.parse(data.startsAt);
  if (!Number.isFinite(slotStartMs)) {
    throw new GroomingServiceError('slot_not_available', 'El horario elegido no es válido.');
  }

  const nowMs = Date.now();
  const minStartMs = nowMs + MIN_LEAD_MINUTES * 60 * 1000;
  if (slotStartMs < minStartMs) {
    throw new GroomingServiceError(
      'slot_not_available',
      'Las reservas requieren al menos 2 horas de anticipación.',
    );
  }

  const startParts = getLimaParts(slotStartMs);
  const shift = GROOMER_HOURS.find(
    (h) => h.groomerId === groomer.id && h.weekday === startParts.weekday,
  );
  if (!shift) {
    throw new GroomingServiceError(
      'slot_not_available',
      'Ese especialista no atiende en el día seleccionado.',
    );
  }

  const startMinuteOfDay = startParts.hour * 60 + startParts.minute;
  const shiftStartMin = timeHHMMToMinutes(shift.startTime);
  const shiftEndMin = timeHHMMToMinutes(shift.endTime);

  if (
    startMinuteOfDay < shiftStartMin ||
    (startMinuteOfDay - shiftStartMin) % SLOT_STEP_MINUTES !== 0 ||
    startMinuteOfDay + priceEntry.durationMin > shiftEndMin
  ) {
    throw new GroomingServiceError(
      'slot_not_available',
      'El horario seleccionado está fuera del turno disponible.',
    );
  }

  const slotEndMs = slotStartMs + priceEntry.durationMin * 60 * 1000;
  const timeOffBlocks = createSeedGroomerTimeOff(nowMs).filter(
    (t) => t.groomerId === groomer.id,
  );
  if (
    timeOffBlocks.some((block) =>
      hasOverlap(slotStartMs, slotEndMs, Date.parse(block.startsAt), Date.parse(block.endsAt)),
    )
  ) {
    throw new GroomingServiceError(
      'slot_not_available',
      'Ese bloque horario está reservado para pausa interna.',
    );
  }

  const db = getLocalDb();
  const conflict = db.appointments.some(
    (appt) =>
      appt.groomerId === groomer.id &&
      isActiveAppointmentStatus(appt.status) &&
      hasOverlap(slotStartMs, slotEndMs, Date.parse(appt.startsAt), Date.parse(appt.endsAt)),
  );
  if (conflict) {
    throw new GroomingServiceError(
      'slot_taken',
      'Ese horario acaba de ocuparse, elige otro.',
    );
  }

  const totalCents = priceEntry.priceCents;
  const depositCents = Math.ceil(totalCents * DEPOSIT_RATE);
  const code = `CT-${db.nextAppointmentSeq}`;
  const createdAt = toLimaIsoString(nowMs);
  const expiresAt = toLimaIsoString(nowMs + APPOINTMENT_HOLD_MINUTES * 60 * 1000);

  const appointment: Appointment = {
    id: `appt-${nowMs}-${db.nextAppointmentSeq}`,
    code,
    ownerId: input.ownerId,
    customerName: data.customerName,
    contactPhone: data.contactPhone,
    petId: input.petId,
    petName: data.petName,
    petSpecies: data.petSpecies,
    petBreed: data.petBreed,
    size: data.size,
    serviceId: service.id,
    groomerId: groomer.id,
    startsAt: toLimaIsoString(slotStartMs),
    endsAt: toLimaIsoString(slotEndMs),
    status: 'pending_payment',
    totalCents,
    depositCents,
    paymentMethod: data.paymentMethod,
    expiresAt,
    notes: data.notes,
    createdAt,
  };

  saveLocalDb({
    ...db,
    appointments: [appointment, ...db.appointments],
    nextAppointmentSeq: db.nextAppointmentSeq + 1,
  });

  return appointment;
}

export function attachProof(code: string, file: File): Appointment {
  if (!ALLOWED_PROOF_TYPES.has(file.type)) {
    throw new GroomingServiceError(
      'invalid_input',
      'Formato no compatible. Sube una imagen JPG, PNG o WebP.',
    );
  }
  if (file.size > MAX_PROOF_BYTES) {
    throw new GroomingServiceError(
      'invalid_input',
      'La imagen supera el máximo de 3 MB.',
    );
  }

  const db = getLocalDb();
  const idx = db.appointments.findIndex(
    (a) => a.code.toUpperCase() === code.trim().toUpperCase(),
  );
  if (idx === -1) {
    throw new GroomingServiceError('invalid_input', 'No encontramos esa cita.');
  }

  const existing = db.appointments[idx];
  if (existing.status === 'cancelled') {
    throw new GroomingServiceError(
      'slot_not_available',
      'Esta cita venció sin comprobante y el horario fue liberado.',
    );
  }

  const updated: Appointment = {
    ...existing,
    paymentProofName: file.name,
    status: 'payment_review',
  };

  const nextAppointments = [...db.appointments];
  nextAppointments[idx] = updated;
  saveLocalDb({
    ...db,
    appointments: nextAppointments,
  });

  return updated;
}

export function getAppointmentByCode(code: string): Appointment | undefined {
  const db = getLocalDb();
  return db.appointments.find(
    (a) => a.code.toUpperCase() === code.trim().toUpperCase(),
  );
}

export function listAppointmentsByOwner(ownerId: string): Appointment[] {
  const db = getLocalDb();
  return db.appointments.filter((a) => a.ownerId === ownerId);
}

export function cancelAppointment(code: string, ownerId?: string): Appointment {
  const db = getLocalDb();
  const idx = db.appointments.findIndex(
    (a) => a.code.toUpperCase() === code.trim().toUpperCase(),
  );
  if (idx === -1) {
    throw new GroomingServiceError('invalid_input', 'No encontramos esa cita.');
  }
  const existing = db.appointments[idx];
  if (ownerId && existing.ownerId !== ownerId) {
    throw new GroomingServiceError('invalid_input', 'No puedes modificar esta cita.');
  }
  if (existing.status !== 'pending_payment') {
    throw new GroomingServiceError(
      'invalid_input',
      'Solo se pueden cancelar citas pendientes de pago.',
    );
  }

  const updated: Appointment = {
    ...existing,
    status: 'cancelled',
  };
  const nextAppointments = [...db.appointments];
  nextAppointments[idx] = updated;
  saveLocalDb({
    ...db,
    appointments: nextAppointments,
  });
  return updated;
}

export function listPetsByOwner(ownerId: string): Pet[] {
  return getLocalDb().pets.filter((p) => p.ownerId === ownerId);
}

export function savePet(
  ownerId: string,
  raw: z.input<typeof petInputSchema>,
  petId?: string,
): Pet {
  const parsed = petInputSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new GroomingServiceError(
      'invalid_input',
      firstIssue?.message ?? 'Revisa los datos de tu mascota.',
    );
  }

  const db = getLocalDb();
  const data = parsed.data;

  if (petId) {
    const idx = db.pets.findIndex((p) => p.id === petId && p.ownerId === ownerId);
    if (idx === -1) {
      throw new GroomingServiceError('invalid_input', 'Mascota no encontrada.');
    }
    const updated: Pet = {
      ...db.pets[idx],
      ...data,
    };
    const nextPets = [...db.pets];
    nextPets[idx] = updated;
    saveLocalDb({ ...db, pets: nextPets });
    return updated;
  }

  const created: Pet = {
    id: `pet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ownerId,
    ...data,
    photoUrl: '/img/pets/milo-demo.jpg',
  };
  saveLocalDb({ ...db, pets: [created, ...db.pets] });
  return created;
}

export function deletePet(petId: string, ownerId: string): void {
  const db = getLocalDb();
  saveLocalDb({
    ...db,
    pets: db.pets.filter((p) => !(p.id === petId && p.ownerId === ownerId)),
  });
}

export const groomingService = {
  getGroomingServices,
  getHomeGroomingServices,
  getServicePrice,
  getGroomers,
  getPetSizeOptions,
  getWorkflowSteps,
  getHouseRules,
  getAvailableSlots,
  bookAppointment,
  attachProof,
  getAppointmentByCode,
  listAppointmentsByOwner,
  cancelAppointment,
  listPetsByOwner,
  savePet,
  deletePet,
};
