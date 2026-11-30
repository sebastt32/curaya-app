/** Formats an integer COP amount as `$120.000` (Colombian thousands separator). */
export function formatCop(value: number): string {
  const digits = Math.round(Math.abs(value)).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${value < 0 ? '-' : ''}$${grouped}`;
}

/** Parses user input such as `$ 1.500.000` into an integer, or null when empty/invalid. */
export function parseCop(input: string): number | null {
  const digits = input.replace(/[$\s.]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  return Number(digits);
}
