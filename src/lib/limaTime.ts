const LIMA_OFFSET_MS = 5 * 60 * 60 * 1000; // UTC-5 fijo todo el año (sin horario de verano)
const LIMA_OFFSET_STR = '-05:00';

const WEEKDAY_NAMES_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] as const;
const MONTH_NAMES_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Convierte un timestamp UTC a componentes en calendario de Lima (UTC-5).
 */
export function getLimaParts(epochMs: number = Date.now()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  dateKey: string;
  timeKey: string;
} {
  const shifted = new Date(epochMs - LIMA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  const second = shifted.getUTCSeconds();
  const weekday = shifted.getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    weekday,
    dateKey: `${year}-${pad2(month)}-${pad2(day)}`,
    timeKey: `${pad2(hour)}:${pad2(minute)}`,
  };
}

export function getLimaYear(epochMs: number = Date.now()): number {
  return getLimaParts(epochMs).year;
}

export function addDaysToLimaDateKey(dateKey: string, deltaDays: number): string {
  const baseMs = Date.parse(`${dateKey}T12:00:00${LIMA_OFFSET_STR}`);
  const targetMs = baseMs + deltaDays * 24 * 60 * 60 * 1000;
  return getLimaParts(targetMs).dateKey;
}

export function getUpcomingLimaDates(days: number = 14, fromEpochMs: number = Date.now()): {
  dateKey: string;
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  weekdayShort: string;
  dayNum: number;
  monthShort: string;
  label: string;
}[] {
  const todayKey = getLimaParts(fromEpochMs).dateKey;
  const result = [];
  for (let i = 0; i < days; i += 1) {
    const dateKey = addDaysToLimaDateKey(todayKey, i);
    const ms = Date.parse(`${dateKey}T12:00:00${LIMA_OFFSET_STR}`);
    const parts = getLimaParts(ms);
    const weekdayShort = WEEKDAY_NAMES_SHORT[parts.weekday];
    const monthShort = MONTH_NAMES_SHORT[parts.month - 1] ?? '';
    const prefix = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : weekdayShort;
    result.push({
      dateKey,
      weekday: parts.weekday,
      weekdayShort,
      dayNum: parts.day,
      monthShort,
      label: `${prefix} ${parts.day} ${monthShort}`,
    });
  }
  return result;
}

export function parseLimaDateTime(dateKey: string, timeHHMM: string): number {
  return Date.parse(`${dateKey}T${timeHHMM}:00${LIMA_OFFSET_STR}`);
}

export function toLimaIsoString(epochMs: number): string {
  const p = getLimaParts(epochMs);
  return `${p.dateKey}T${pad2(p.hour)}:${pad2(p.minute)}:${pad2(p.second)}${LIMA_OFFSET_STR}`;
}

export function timeHHMMToMinutes(timeHHMM: string): number {
  const [hStr, mStr] = timeHHMM.split(':');
  const h = Number.parseInt(hStr ?? '0', 10);
  const m = Number.parseInt(mStr ?? '0', 10);
  return h * 60 + m;
}

export function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function formatLimaTime12h(isoString: string): string {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return '';
  const { hour, minute } = getLimaParts(ms);
  const period = hour >= 12 ? 'p. m.' : 'a. m.';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${pad2(minute)} ${period}`;
}

export function formatLimaDateLabel(isoString: string): string {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return '';
  const { weekday, day, month, year } = getLimaParts(ms);
  return `${WEEKDAY_NAMES_SHORT[weekday]} ${day} ${MONTH_NAMES_SHORT[month - 1] ?? ''} ${year}`;
}

export function formatLimaDateTimeLabel(isoString: string): string {
  const dateStr = formatLimaDateLabel(isoString);
  const timeStr = formatLimaTime12h(isoString);
  if (!dateStr || !timeStr) return '';
  return `${dateStr} · ${timeStr} (hora de Lima)`;
}
