export const SITE_CONFIG = {
  brandName: 'Govt Career Alerts',
  shortBrand: 'SJH',
  tagline: 'Verified Government Jobs, Exam Guides & Official Career Updates',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'https://govtcareeralerts.com').replace(/\/+$/, ''),
  apiUrl: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, ''),
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'info@govtcareeralerts.com',
  editorialEmail: process.env.NEXT_PUBLIC_EDITORIAL_EMAIL || 'info@govtcareeralerts.com',
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL || 'info@govtcareeralerts.com',
  editorialTeamName: 'Govt Career Alerts Editorial Desk',
  defaultOgImage: '/opengraph-image'
};

/**
 * Build a normalized canonical URL matching Next.js trailingSlash: false
 */
export function buildCanonicalUrl(path: string = '/'): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (cleanPath === '/') {
    return `${SITE_CONFIG.siteUrl}/`;
  }
  return `${SITE_CONFIG.siteUrl}${cleanPath.replace(/\/+$/, '')}`;
}

/**
 * Normalize internal href paths (no trailing slash except root '/')
 */
export function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '');
}

const MONTH_MAP: Record<string, string> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  sept: '09',
  oct: '10',
  nov: '11',
  dec: '12'
};

/**
 * Parse ISO ('2026-09-28') or human dates ('21 Aug 2025') into YYYY-MM-DD.
 * Returns null if unparseable.
 */
export function toIsoDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();

  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  // DD Mon YYYY (e.g., 21 Aug 2025)
  const dmyMatch = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const monthKey = dmyMatch[2].slice(0, 4).toLowerCase();
    const month = MONTH_MAP[monthKey] || MONTH_MAP[monthKey.slice(0, 3)];
    const year = dmyMatch[3];
    if (month) {
      return `${year}-${month}-${day}`;
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  return null;
}

/**
 * Parse numeric salary range (min/max) from text like "₹24,280 – ₹72,850 per month"
 */
/** 7th CPC pay matrix: entry basic pay of each level (official, Government of India). */
const PAY_LEVEL_BASIC: Record<string, number> = {
  '1': 18000, '2': 19900, '3': 21700, '4': 25500, '5': 29200, '6': 35400, '7': 44900, '8': 47600, '9': 53100,
  '10': 56100, '11': 67700, '12': 78800, '13': 123100, '13a': 131100, '14': 144200, '15': 182200, '16': 205400,
  '17': 225000, '18': 250000
};

export function parseSalaryRange(salaryText: string, salaryNum?: number): { min: number; max?: number } | null {
  // "Pay Level 4 to Level 12", "Level-7", "Pay Level 10 (7th CPC)" with no rupee amounts: use the pay matrix
  if (/level/i.test(salaryText) && !/\d{2},?\d{3}/.test(salaryText)) {
    const levels = [...salaryText.matchAll(/level[\s-]*(\d{1,2}a?)\b/gi)].map((m) => PAY_LEVEL_BASIC[m[1].toLowerCase()]).filter(Boolean);
    const extra = [...salaryText.matchAll(/\bto\s+(?:level[\s-]*)?(\d{1,2}a?)\b/gi)].map((m) => PAY_LEVEL_BASIC[m[1].toLowerCase()]).filter(Boolean);
    const all = [...levels, ...extra];
    if (all.length) {
      const min = Math.min(...all);
      const max = Math.max(...all);
      return max > min ? { min, max } : { min };
    }
  }
  const matches = salaryText.replace(/,/g, '').match(/\d{4,7}/g);
  if (matches && matches.length >= 2) {
    const nums = matches.map(Number).filter((n) => n >= 5000);
    if (nums.length >= 2) {
      return { min: Math.min(...nums), max: Math.max(...nums) };
    }
  }
  if (matches && matches.length === 1) {
    const num = Number(matches[0]);
    if (num >= 5000) return { min: num };
  }
  if (salaryNum && salaryNum >= 5000) {
    return { min: salaryNum };
  }
  return null;
}

/** Today's calendar date in India, YYYY-MM-DD. */
export function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
}
