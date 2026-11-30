import {
  bogotaDateKey,
  formatDate,
  formatDateTime,
  formatDayChip,
  formatTime,
  nextBogotaDays,
} from './date';

describe('Bogota date helpers (UTC-05:00, no DST)', () => {
  it('computes the Bogota calendar date of an instant', () => {
    expect(bogotaDateKey(new Date('2026-12-01T04:59:00Z'))).toBe('2026-11-30');
    expect(bogotaDateKey(new Date('2026-12-01T05:00:00Z'))).toBe('2026-12-01');
  });

  it('lists the next N days starting today in Bogota', () => {
    const days = nextBogotaDays(60, new Date('2026-12-31T23:00:00Z'));
    expect(days).toHaveLength(60);
    expect(days[0]).toBe('2026-12-31');
    expect(days[1]).toBe('2027-01-01');
    expect(days[59]).toBe('2027-02-28');
  });

  it('formats times in 12h Colombian style', () => {
    expect(formatTime('2026-12-01T13:00:00Z')).toBe('8:00 a. m.');
    expect(formatTime('2026-12-01T17:30:00Z')).toBe('12:30 p. m.');
    expect(formatTime('2026-12-02T04:15:00Z')).toBe('11:15 p. m.');
    expect(formatTime('2026-12-01T05:00:00Z')).toBe('12:00 a. m.');
  });

  it('formats dates and date-times in Spanish', () => {
    expect(formatDate('2026-12-01T13:00:00Z')).toBe('1 dic 2026');
    expect(formatDateTime('2026-12-01T13:00:00Z')).toBe('martes 1 de diciembre, 8:00 a. m.');
  });

  it('formats a day chip from a YYYY-MM-DD key', () => {
    expect(formatDayChip('2026-12-01')).toEqual({
      weekday: 'mar',
      day: '1',
      month: 'dic',
      label: 'martes 1 de diciembre',
    });
  });
});
