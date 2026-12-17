import type { District } from '@/src/types/domain';

export const STORE_SETTINGS = {
  freeShippingThresholdCents: 15000,
  orderHoldHours: 24,
} as const;

export const DISTRICTS: District[] = [
  { name: 'Miraflores', feeCents: 800, isActive: true },
  { name: 'San Isidro', feeCents: 800, isActive: true },
  { name: 'Barranco', feeCents: 800, isActive: true },
  { name: 'Surquillo', feeCents: 800, isActive: true },
  { name: 'Lince', feeCents: 900, isActive: true },
  { name: 'Jesús María', feeCents: 900, isActive: true },
  { name: 'Magdalena del Mar', feeCents: 900, isActive: true },
  { name: 'Pueblo Libre', feeCents: 1000, isActive: true },
  { name: 'San Borja', feeCents: 900, isActive: true },
  { name: 'Santiago de Surco', feeCents: 1000, isActive: true },
  { name: 'San Miguel', feeCents: 1100, isActive: true },
  { name: 'La Molina', feeCents: 1200, isActive: true },
  { name: 'Chorrillos', feeCents: 1100, isActive: true },
  { name: 'Breña', feeCents: 1000, isActive: true },
  { name: 'Cercado de Lima', feeCents: 1100, isActive: true },
  { name: 'La Victoria', feeCents: 1000, isActive: true },
  { name: 'San Luis', feeCents: 1100, isActive: true },
  { name: 'Ate (Salamanca)', feeCents: 1300, isActive: true },
];
