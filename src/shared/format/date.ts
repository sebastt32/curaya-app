/**
 * Date helpers in the business timezone America/Bogota (UTC-05:00, no DST).
 * Implemented with a fixed offset so results do not depend on the device timezone
 * or on Intl support in the JS engine.
 */
const BOGOTA_OFFSET_MS = -5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const WEEKDAYS_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** A Date whose UTC fields read as Bogota wall-clock time. */
function bogotaClock(instant: Date | string): Date {
  return new Date(new Date(instant).getTime() + BOGOTA_OFFSET_MS);
}

const pad = (n: number) => String(n).padStart(2, '0');

function keyOf(clock: Date): string {
  return `${clock.getUTCFullYear()}-${pad(clock.getUTCMonth() + 1)}-${pad(clock.getUTCDate())}`;
}

/** `YYYY-MM-DD` of the instant in Bogota. */
export function bogotaDateKey(instant: Date | string = new Date()): string {
  return keyOf(bogotaClock(instant));
}

/** The next `count` Bogota calendar days, starting today. */
export function nextBogotaDays(count: number, now: Date = new Date()): string[] {
  const today = bogotaClock(now);
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Array.from({ length: count }, (_, i) => keyOf(new Date(start + i * DAY_MS)));
}

export function formatTime(instant: string): string {
  const clock = bogotaClock(instant);
  const hours = clock.getUTCHours();
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${pad(clock.getUTCMinutes())} ${hours < 12 ? 'a. m.' : 'p. m.'}`;
}

export function formatDate(instant: string): string {
  const clock = bogotaClock(instant);
  return `${clock.getUTCDate()} ${MONTHS_SHORT[clock.getUTCMonth()]} ${clock.getUTCFullYear()}`;
}

function longDay(clock: Date): string {
  return `${WEEKDAYS[clock.getUTCDay()]} ${clock.getUTCDate()} de ${MONTHS[clock.getUTCMonth()]}`;
}

export function formatDateTime(instant: string): string {
  return `${longDay(bogotaClock(instant))}, ${formatTime(instant)}`;
}

/** Labels for a `YYYY-MM-DD` key (interpreted as a Bogota calendar day). */
export function formatDayChip(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  const clock = new Date(Date.UTC(y, m - 1, d));
  return {
    weekday: WEEKDAYS_SHORT[clock.getUTCDay()],
    day: String(d),
    month: MONTHS_SHORT[m - 1],
    label: longDay(clock),
  };
}
