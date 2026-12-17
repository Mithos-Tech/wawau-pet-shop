import { createSeedAppointments, SEED_DEMO_PETS } from '@/src/data/grooming';
import { PRODUCT_VARIANTS } from '@/src/data/products';
import type { Appointment, Complaint, Order, Pet } from '@/src/types/domain';

export const LOCAL_DB_STORAGE_KEY = 'luvoxpet_local_db';

export interface LocalDbState {
  version: 2;
  variantStocks: Record<string, number>;
  orders: Order[];
  nextOrderSeq: number;
  appointments: Appointment[];
  nextAppointmentSeq: number;
  pets: Pet[];
  complaints: Complaint[];
  nextComplaintSeqByYear: Record<string, number>;
}

function createSeedState(): LocalDbState {
  const variantStocks: Record<string, number> = {};
  for (const variant of PRODUCT_VARIANTS) {
    variantStocks[variant.id] = variant.stock;
  }
  return {
    version: 2,
    variantStocks,
    orders: [],
    nextOrderSeq: 1001,
    appointments: createSeedAppointments(),
    nextAppointmentSeq: 1005,
    pets: [...SEED_DEMO_PETS],
    complaints: [],
    nextComplaintSeqByYear: {},
  };
}

function readRawDb(): LocalDbState {
  try {
    const raw = window.localStorage.getItem(LOCAL_DB_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      writeRawDb(seed);
      return seed;
    }

    const parsed = JSON.parse(raw) as Omit<Partial<LocalDbState>, 'version'> & {
      version?: number;
    };
    if (
      (parsed.version !== 1 && parsed.version !== 2) ||
      !parsed.variantStocks ||
      !Array.isArray(parsed.orders) ||
      typeof parsed.nextOrderSeq !== 'number'
    ) {
      const seed = createSeedState();
      writeRawDb(seed);
      return seed;
    }

    const mergedStocks = { ...parsed.variantStocks };
    for (const variant of PRODUCT_VARIANTS) {
      if (typeof mergedStocks[variant.id] !== 'number') {
        mergedStocks[variant.id] = variant.stock;
      }
    }

    const migrated: LocalDbState = {
      version: 2,
      variantStocks: mergedStocks,
      orders: parsed.orders,
      nextOrderSeq: parsed.nextOrderSeq,
      appointments: Array.isArray(parsed.appointments)
        ? parsed.appointments
        : createSeedAppointments(),
      nextAppointmentSeq:
        typeof parsed.nextAppointmentSeq === 'number' ? parsed.nextAppointmentSeq : 1005,
      pets: Array.isArray(parsed.pets) ? parsed.pets : [...SEED_DEMO_PETS],
      complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [],
      nextComplaintSeqByYear:
        parsed.nextComplaintSeqByYear && typeof parsed.nextComplaintSeqByYear === 'object'
          ? parsed.nextComplaintSeqByYear
          : {},
    };

    if (parsed.version === 1) {
      writeRawDb(migrated);
    }

    return migrated;
  } catch {
    return createSeedState();
  }
}

export function writeRawDb(state: LocalDbState): void {
  try {
    window.localStorage.setItem(LOCAL_DB_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar error de cuota en modo privado
  }
}

/**
 * Marca como cancelados los pedidos pendientes cuyo expiresAt ya venció sin comprobante
 * y devuelve el stock reservado.
 */
export function expireStaleOrders(): number {
  const db = readRawDb();
  const now = Date.now();
  let cancelledCount = 0;
  const updatedStocks = { ...db.variantStocks };

  const updatedOrders = db.orders.map((order) => {
    if (
      order.status === 'pending_payment' &&
      !order.paymentProofName &&
      Date.parse(order.expiresAt) <= now
    ) {
      cancelledCount += 1;
      for (const item of order.items) {
        const current = updatedStocks[item.variantId] ?? 0;
        updatedStocks[item.variantId] = current + item.qty;
      }
      return {
        ...order,
        status: 'cancelled' as const,
      };
    }
    return order;
  });

  if (cancelledCount > 0) {
    writeRawDb({
      ...db,
      variantStocks: updatedStocks,
      orders: updatedOrders,
    });
  }

  return cancelledCount;
}

/**
 * Marca como canceladas las citas pendientes cuyo expiresAt ya venció sin comprobante
 * para liberar el horario en la agenda.
 */
export function expireStaleAppointments(): number {
  const db = readRawDb();
  const now = Date.now();
  let cancelledCount = 0;

  const updatedAppointments = db.appointments.map((appointment) => {
    if (
      appointment.status === 'pending_payment' &&
      !appointment.paymentProofName &&
      Date.parse(appointment.expiresAt) <= now
    ) {
      cancelledCount += 1;
      return {
        ...appointment,
        status: 'cancelled' as const,
      };
    }
    return appointment;
  });

  if (cancelledCount > 0) {
    writeRawDb({
      ...db,
      appointments: updatedAppointments,
    });
  }

  return cancelledCount;
}

export function getLocalDb(): LocalDbState {
  expireStaleOrders();
  expireStaleAppointments();
  return readRawDb();
}

export function saveLocalDb(state: LocalDbState): void {
  writeRawDb(state);
}

export function resetLocalDemoDb(): LocalDbState {
  const seed = createSeedState();
  writeRawDb(seed);
  return seed;
}
