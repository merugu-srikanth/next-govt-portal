/** Today's calendar date in India, YYYY-MM-DD. */
export function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Accepts YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY or "21 Aug 2025". Returns YYYY-MM-DD, or '' if not a real date. */
export function toIsoDate(value: unknown): string {
  if (typeof value !== 'string') return '';
  const s = value.trim();
  let y = '';
  let mo = '';
  let d = '';
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    [, y, mo, d] = iso;
  } else {
    const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    const named = s.match(/^(\d{1,2})[\s-]+([A-Za-z]{3,9})\.?,?[\s-]+(\d{4})$/);
    if (dmy) {
      [, d, mo, y] = dmy;
    } else if (named) {
      const month = MONTHS.indexOf(named[2].slice(0, 3).toLowerCase()) + 1;
      if (!month) return '';
      [, d, , y] = named;
      mo = String(month);
    } else {
      return '';
    }
  }
  const out = `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
  const parsed = new Date(`${out}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(out) ? out : '';
}

export function isPastDate(value: unknown): boolean {
  const iso = toIsoDate(value);
  return iso !== '' && iso < todayIST();
}
