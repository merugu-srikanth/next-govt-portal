import { MetadataRoute } from 'next';
import {
  buildAbsoluteUrl,
  computeTaxonomies,
  fetchPublicJobs,
  fetchPublicPages,
  fetchPublicSettings,
  fetchPublicStates,
  filterByState
} from '@/lib/api-client';
import { toIsoDate } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // While the site is still being built the sitemap lists no pages. At go-live set
  // SITEMAP_ENABLED to "true" in wrangler.jsonc (vars) and redeploy.
  if (process.env.SITEMAP_ENABLED !== 'true') return [];

  const [settings, jobs, states, pages] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ limit: 500 }),
    fetchPublicStates(),
    fetchPublicPages()
  ]);

  const siteUrl = settings.seo.siteUrl;
  const taxonomies = computeTaxonomies(jobs);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl(siteUrl, '/'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0
    },
    {
      url: buildAbsoluteUrl(siteUrl, '/govt-jobs'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: buildAbsoluteUrl(siteUrl, '/jobs-by-state'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: buildAbsoluteUrl(siteUrl, '/jobs-by-department'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: buildAbsoluteUrl(siteUrl, '/walk-in-jobs'),
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8
    }
  ];

  // Approved CMS Pages (policies + custom pages)
  const cmsRoutes: MetadataRoute.Sitemap = pages
    .filter((p) => p.slug !== 'home' && p.slug !== 'govt-jobs' && !p.seo?.noIndex)
    .map((p) => ({
      url: buildAbsoluteUrl(siteUrl, `/${p.slug}`),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: p.pageType === 'custom' ? 0.7 : 0.5
    }));

  // Approved Jobs (excluding noIndex jobs)
  const jobRoutes: MetadataRoute.Sitemap = jobs
    .filter((j) => !j.seo?.noIndex)
    .map((job) => {
      const parsedDate = toIsoDate(job.lastUpdated) || toIsoDate(job.notificationDate);
      return {
        url: buildAbsoluteUrl(siteUrl, `/jobs/${job.slug}`),
        lastModified: parsedDate ? new Date(parsedDate) : new Date(),
        changeFrequency: 'daily',
        priority: 0.85
      };
    });

  const deptRoutes: MetadataRoute.Sitemap = taxonomies.departments.map((d) => ({
    url: buildAbsoluteUrl(siteUrl, `/jobs-by-department/${d.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75
  }));

  const qualRoutes: MetadataRoute.Sitemap = taxonomies.qualifications.map((q) => ({
    url: buildAbsoluteUrl(siteUrl, `/jobs-by-qualification/${q.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75
  }));

  const activeStateSlugs = new Set<string>(
    states
      .filter((st) => filterByState(jobs, st.slug).jobs.length > 0 && !st.seo?.noIndex)
      .map((st) => st.slug)
  );
  taxonomies.states.forEach((s) => activeStateSlugs.add(s.slug));

  const stateRoutes: MetadataRoute.Sitemap = Array.from(activeStateSlugs).map((slug) => ({
    url: buildAbsoluteUrl(siteUrl, `/jobs-by-state/${slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.7
  }));

  const postRoutes: MetadataRoute.Sitemap = taxonomies.posts.map((p) => ({
    url: buildAbsoluteUrl(siteUrl, `/jobs-by-post/${p.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.65
  }));

  return [
    ...staticRoutes,
    ...cmsRoutes,
    ...jobRoutes,
    ...deptRoutes,
    ...qualRoutes,
    ...stateRoutes,
    ...postRoutes
  ];
}
