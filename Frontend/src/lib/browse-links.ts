import { qualificationSlug } from '@/lib/api-client';
import type { PublicTaxonomies } from '@/lib/footer-categories';

/** Usual order of study levels; anything else follows by number of jobs. */
const LEVELS = ['8th-pass', '10th-pass', '12th-pass', 'iti', 'diploma', 'graduate', 'btechbe', 'post-graduate'];

export interface BrowseItem {
  label: string;
  slug: string;
  count: number;
}

/** Real qualification pages that have jobs, one entry per address, in study order. */
export function qualificationItems(taxonomies: PublicTaxonomies | null): BrowseItem[] {
  const items = new Map<string, BrowseItem>();
  for (const q of taxonomies?.qualifications ?? []) {
    // Notices sometimes carry a sentence instead of a qualification; those are not menu choices
    if (!q.count || q.name.length > 18 || /^any\b|^other/i.test(q.name)) continue;
    const slug = qualificationSlug(q.name);
    const same = items.get(slug);
    if (same) same.count += q.count;
    else items.set(slug, { label: q.name.replace(/^Post Graduate$/, 'Post-Graduate').replace('12th/10+2', '12th Pass'), slug, count: q.count });
  }
  const rank = (s: string) => (LEVELS.indexOf(s) + 1 || 99);
  return [...items.values()].filter((i) => i.count >= 2).sort((a, b) => rank(a.slug) - rank(b.slug) || b.count - a.count);
}

/**
 * Where "Find jobs" goes, using pages that already exist: a state or qualification alone has its own page;
 * words, or several choices together, go to the site search, which matches title, state and qualification.
 */
export function findJobsHref(words: string, state: { label: string; slug: string } | null, qualification: { label: string; slug: string } | null): string {
  const q = words.trim();
  if (!q && !state && !qualification) return '/govt-jobs';
  if (!q && state && !qualification) return `/jobs-by-state/${state.slug}`;
  if (!q && qualification && !state) return `/jobs-by-qualification/${qualification.slug}`;
  return `/search?q=${encodeURIComponent([q, state?.label, qualification?.label].filter(Boolean).join(' '))}`;
}
