import { MetadataRoute } from 'next';
import {
  buildAbsoluteUrl,
  computeTaxonomies,
  fetchPublicJobs,
  fetchPublicPages,
  fetchPublicSettings,
  fetchPublicStates,
  filterByPost,
  filterByState,
  MIN_JOBS_FOR_POST_PAGE,
  type PublicJobNotification
} from '@/lib/api-client';
import { isApprenticeship, isInternship } from '@/lib/programs';
import { toIsoDate } from '@/lib/site-config';

export const dynamic = 'force-dynamic';


/** Pages that are always served by the app itself (CMS pages with these slugs are not listed twice). */
const APP_PAGES = ['about', 'contact', 'editorial-policy', 'disclaimer', 'privacy-policy', 'terms-and-conditions'];

/**
 * XML sitemap. Rules (Google Search Central):
 * - only canonical, indexable URLs that answer 200 (no redirects, no noindex, no empty listings);
 * - <lastmod> is the real date the content last changed, never "now"; changefreq/priority are left out
 *   because Google ignores them.
 * Turned on with SITEMAP_ENABLED="true" (wrangler.jsonc vars).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.SITEMAP_ENABLED !== 'true') return [];

  const [settings, jobs, states, pages, admitCards, answerKeys, results, syllabus] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ limit: 1000 }),
    fetchPublicStates(),
    fetchPublicPages(),
    fetchPublicJobs({ update: 'admitCard', limit: 1000 }),
    fetchPublicJobs({ update: 'answerKey', limit: 1000 }),
    fetchPublicJobs({ update: 'result', limit: 1000 }),
    fetchPublicJobs({ update: 'syllabus', limit: 1000 })
  ]);

  // If the API could not be reached, list nothing rather than a sitemap that drops every job.
  if (!jobs.length) return [];

  const siteUrl = settings.seo.siteUrl;
  const url = (path: string) => buildAbsoluteUrl(siteUrl, path);

  const changed = (j: PublicJobNotification) => toIsoDate(j.lastUpdated) || toIsoDate(j.notificationDate) || null;
  const newest = (list: PublicJobNotification[]): Date | undefined => {
    const dates = list.map(changed).filter((d): d is string => !!d).sort();
    return dates.length ? new Date(dates[dates.length - 1]) : undefined;
  };
  const entry = (path: string, lastModified?: Date | string | null) => ({
    url: url(path),
    ...(lastModified ? { lastModified: new Date(lastModified) } : {})
  });

  const indexable = jobs.filter((j) => !j.seo?.noIndex);
  const siteChanged = newest(indexable);
  const taxonomies = computeTaxonomies(indexable);
  const bySlug = <T extends { slug: string }>(items: T[]) => items.filter((x) => x.slug);
  const jobsWhere = (test: (j: PublicJobNotification) => boolean) => indexable.filter(test);

  const routes: MetadataRoute.Sitemap = [
    entry('/', siteChanged),
    entry('/govt-jobs', siteChanged),
    entry('/jobs-by-state', siteChanged),
    entry('/jobs-by-department', siteChanged),
    entry('/jobs-by-qualification', siteChanged),
    entry('/job-alerts')
  ];

  // Section pages: only when they have something to show.
  const sections: Array<[string, PublicJobNotification[]]> = [
    ['/walk-in-jobs', jobsWhere((j) => Boolean(j.isWalkIn))],
    ['/internships', jobsWhere(isInternship)],
    ['/apprenticeships', jobsWhere(isApprenticeship)],
    ['/admit-cards', admitCards],
    ['/answer-keys', answerKeys],
    ['/results', results],
    ['/syllabus', syllabus]
  ];
  for (const [path, list] of sections) if (list.length) routes.push(entry(path, newest(list)));

  // About, contact and policy pages, plus approved custom CMS pages.
  const pageBySlug = new Map(pages.map((p) => [p.slug, p]));
  for (const slug of APP_PAGES) {
    const p = pageBySlug.get(slug);
    if (p?.seo?.noIndex) continue;
    routes.push(entry(`/${slug}`, (p as { updatedAt?: string } | undefined)?.updatedAt));
  }
  for (const p of pages) {
    if (p.pageType !== 'custom' || p.seo?.noIndex || APP_PAGES.includes(p.slug) || !p.slug) continue;
    if (p.slug === 'home' || p.slug === 'govt-jobs') continue;
    routes.push(entry(`/${p.slug}`, (p as { updatedAt?: string }).updatedAt));
  }

  // Every published job page.
  for (const j of indexable) routes.push(entry(`/jobs/${j.slug}`, changed(j)));

  // Listing pages with at least one job.
  for (const d of bySlug(taxonomies.departments)) {
    if (d.slug === 'others') continue; // catch-all group: noindex
    routes.push(entry(`/jobs-by-department/${d.slug}`, newest(indexable.filter((j) => j.department === d.name))));
  }
  for (const q of bySlug(taxonomies.qualifications)) {
    routes.push(entry(`/jobs-by-qualification/${q.slug}`, newest(indexable.filter((j) => (j.qualifications || []).some((x) => x === q.name)))));
  }
  const stateSlugs = new Set<string>();
  for (const st of states) {
    if (st.seo?.noIndex) continue;
    if (filterByState(indexable, st.slug).jobs.length > 0) stateSlugs.add(st.slug);
  }
  for (const s of bySlug(taxonomies.states)) {
    const meta = states.find((st) => st.slug === s.slug);
    if (!meta?.seo?.noIndex) stateSlugs.add(s.slug);
  }
  for (const slug of stateSlugs) {
    routes.push(entry(`/jobs-by-state/${slug}`, newest(filterByState(indexable, slug).jobs)));
  }
  for (const p of bySlug(taxonomies.posts)) {
    // Same count the page itself uses to decide noindex
    if (filterByPost(indexable, p.slug).jobs.length < MIN_JOBS_FOR_POST_PAGE) continue;
    routes.push(entry(`/jobs-by-post/${p.slug}`, newest(indexable.filter((j) => (j.postNames || []).includes(p.name)))));
  }

  // One entry per URL.
  const seen = new Set<string>();
  return routes.filter((r) => (seen.has(r.url) ? false : (seen.add(r.url), true)));
}
