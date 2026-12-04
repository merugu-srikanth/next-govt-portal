import { ALL_INDIAN_STATES } from '../data/seed-states';

/** Older and short spellings, written as comparison keys. */
const ALIASES: Record<string, string> = {
  orissa: 'odisha',
  pondicherry: 'puducherry',
  uttaranchal: 'uttarakhand',
  newdelhi: 'delhi',
  nctofdelhi: 'delhi',
  nctdelhi: 'delhi',
  delhinct: 'delhi',
  telanganastate: 'telangana',
  panindia: 'allindia',
  acrossindia: 'allindia'
};

/** One key for every way of writing a state: "Jammu & Kashmir", "Jammu and Kashmir", "jammu-kashmir". */
export function stateKey(value: string): string {
  const key = (value || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/&|\band\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '');
  return ALIASES[key] || key;
}

const NAMES = new Map<string, string>(
  ['All India', ...ALL_INDIAN_STATES.map((s) => String(s.name).replace(/\s*\([^)]*\)/g, '').trim())].map(
    (name) => [stateKey(name), name]
  )
);

/** Known states get one spelling, and no state is listed twice. Unknown values are left as written. */
export function canonicalStates(values: string[]): string[] {
  const out = new Map<string, string>();
  for (const value of values) {
    const text = String(value || '').trim();
    const key = stateKey(text);
    if (key && !out.has(key)) out.set(key, NAMES.get(key) || text);
  }
  return [...out.values()];
}
