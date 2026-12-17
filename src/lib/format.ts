import { clsx, type ClassValue } from 'clsx';
import { BRAND } from '@/src/config/brand';

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/**
 * Formatea montos guardados en céntimos a soles peruanos: 5900 -> "S/ 59.00"
 */
export function formatSoles(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  const amount = (safeCents / 100).toFixed(2);
  return `${BRAND.currencySymbol} ${amount}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours} h` : `${hours} h ${rem} min`;
}
