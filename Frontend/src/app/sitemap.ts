import { MetadataRoute } from 'next';
import { getAllJobs, getAllTaxonomies, getJobsByState } from '@/lib/jobs-service';
import { buildCanonicalUrl, toIsoDate } from '@/lib/site-config';
import { ALL_INDIAN_STATES } from '@/data/states-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const jobs = getAllJobs();
  const taxonomies = getAllTaxonomies();

  // 1. Static and Hub Routes (normalized without trailing slash except root)
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl('/'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0
    },
    {
      url: buildCanonicalUrl('/govt-jobs'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: buildCanonicalUrl('/jobs-by-state'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: buildCanonicalUrl('/jobs-by-department'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: buildCanonicalUrl('/walk-in-jobs'),
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8
    },
    {
      url: buildCanonicalUrl('/about'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: buildCanonicalUrl('/contact'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: buildCanonicalUrl('/editorial-policy'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: buildCanonicalUrl('/disclaimer'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4
    },
    {
      url: buildCanonicalUrl('/privacy-policy'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4
    },
    {
      url: buildCanonicalUrl('/terms-and-conditions'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4
    }
  ];

  // 2. Individual Job Single Pages
  const jobRoutes: MetadataRoute.Sitemap = jobs.map((job) => {
    const parsedDate = toIsoDate(job.lastUpdated) || toIsoDate(job.notificationDate);
    return {
      url: buildCanonicalUrl(`/jobs/${job.slug}`),
      lastModified: parsedDate ? new Date(parsedDate) : new Date(),
      changeFrequency: 'daily',
      priority: 0.85
    };
  });

  // 3. Taxonomy Routes (Departments, Qualifications, Active States, Posts)
  const deptRoutes: MetadataRoute.Sitemap = taxonomies.departments.map((d) => ({
    url: buildCanonicalUrl(`/jobs-by-department/${d.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75
  }));

  const qualRoutes: MetadataRoute.Sitemap = taxonomies.qualifications.map((q) => ({
    url: buildCanonicalUrl(`/jobs-by-qualification/${q.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75
  }));

  // Include all states that have dedicated state jobs OR unique state PSC hub guides
  const activeStateSlugs = new Set<string>(
    ALL_INDIAN_STATES.filter((st) => getJobsByState(st.slug).jobs.length > 0).map((st) => st.slug)
  );
  taxonomies.states.forEach((s) => activeStateSlugs.add(s.slug));

  const stateRoutes: MetadataRoute.Sitemap = Array.from(activeStateSlugs).map((slug) => ({
    url: buildCanonicalUrl(`/jobs-by-state/${slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.7
  }));

  const postRoutes: MetadataRoute.Sitemap = taxonomies.posts.map((p) => ({
    url: buildCanonicalUrl(`/jobs-by-post/${p.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.65
  }));

  return [
    ...staticRoutes,
    ...jobRoutes,
    ...deptRoutes,
    ...qualRoutes,
    ...stateRoutes,
    ...postRoutes
  ];
}
