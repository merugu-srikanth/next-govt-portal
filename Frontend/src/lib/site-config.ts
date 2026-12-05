export const SITE_CONFIG = {
  brandName: 'Govt Career Alerts',
  shortBrand: 'SJH',
  tagline: 'Verified Government Jobs, Exam Guides & Official Career Updates',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'https://govtcareeralerts.com').replace(/\/+$/, ''),
  apiUrl: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, ''),
  adminUrl: (process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@govtcareeralerts.com',
  editorialEmail: process.env.NEXT_PUBLIC_EDITORIAL_EMAIL || 'editorial@govtcareeralerts.com',
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL || 'privacy@govtcareeralerts.com',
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
export function parseSalaryRange(salaryText: string, salaryNum?: number): { min: number; max?: number } | null {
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
