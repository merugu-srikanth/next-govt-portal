import { qualificationSlug, slugify } from '@/lib/api-client';

/** Counts of published jobs, from GET /public/jobs/taxonomies. */
export interface PublicTaxonomies {
  totalJobs: number;
  departments: { name: string; count: number }[];
  qualifications: { name: string; count: number }[];
  states: { name: string; count: number }[];
  programs?: { walkIn: number; internships: number; apprenticeships: number };
}

const MAX_DEPARTMENTS = 4;
const MAX_QUALIFICATIONS = 4;
const GENERIC = new Set(['', 'other', 'others', 'any qualification', 'na', 'n/a']);

const topByCount = <T extends { name: string; count: number }>(items: T[], max: number) =>
  items
    .filter((x) => x.count > 0 && !GENERIC.has(x.name.trim().toLowerCase()))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, max);

/**
 * Footer "Job Categories": built from the jobs that are actually published, so a category appears
 * as soon as it has jobs and disappears when it has none (no links to empty pages).
 */
export function buildFooterCategories(t: PublicTaxonomies | null): { label: string; href: string }[] {
  if (!t) return [];
  const departments = topByCount(t.departments, MAX_DEPARTMENTS).map((d) => ({
    label: `${d.name} Jobs (${d.count})`,
    href: `/jobs-by-department/${slugify(d.name)}`
  }));
  const qualifications = topByCount(t.qualifications, MAX_QUALIFICATIONS).map((q) => ({
    label: `${q.name} Jobs (${q.count})`,
    href: `/jobs-by-qualification/${qualificationSlug(q.name)}`
  }));
  return [...departments, ...qualifications].filter((l) => !/\/$/.test(l.href));
}

/** Drops menu links that point to a section with no published jobs right now. Unknown links are kept. */
export function keepLinksWithData<T extends { href: string }>(links: T[], t: PublicTaxonomies | null): T[] {
  if (!t) return links;
  const has = (list: { name: string; count: number }[], slugOf: (n: string) => string, slug: string) =>
    list.some((x) => x.count > 0 && slugOf(x.name) === slug);
  return links.filter((l) => {
    const path = l.href.split(/[?#]/)[0].replace(/\/+$/, '');
    const p = t.programs;
    if (p && path === '/walk-in-jobs') return p.walkIn > 0;
    if (p && path === '/internships') return p.internships > 0;
    if (p && path === '/apprenticeships') return p.apprenticeships > 0;
    let m = path.match(/^\/jobs-by-department\/(.+)$/);
    if (m) return has(t.departments, slugify, m[1]);
    m = path.match(/^\/jobs-by-qualification\/(.+)$/);
    if (m) return has(t.qualifications, qualificationSlug, m[1]);
    m = path.match(/^\/jobs-by-state\/(.+)$/);
    if (m) return has(t.states, slugify, m[1]);
    return true;
  });
}
