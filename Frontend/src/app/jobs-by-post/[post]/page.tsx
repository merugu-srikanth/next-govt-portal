import { fitTitle } from '@/lib/seo-title';
import React from 'react';
import { ogImages } from '@/lib/og';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  fetchPublicJobs,
  fetchPublicSettings,
  filterByPost,
  MIN_JOBS_FOR_POST_PAGE
} from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getPostEditorialGuide } from '@/lib/editorial-content';

export const dynamic = 'force-dynamic';

interface PostPageProps {
  params: Promise<{ post: string }>;
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { post } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ required: true })
  ]);
  const { name, jobs } = filterByPost(allJobs, post);
  const title = `${name} Recruitment 2026 – Job Profile, Eligibility & Apply Online`;
  const description = `Find active government notifications hiring for ${name} posts in 2026. Review educational eligibility, pay scale, selection pipeline, and verified official links.`;
  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-post/${post}`);

  return {
    title: fitTitle(title, settings.branding.brandName).title,
    description,
    alternates: { canonical: canonicalUrl },
    // One job only: the page repeats the job page, so keep it for visitors but out of the index.
    ...(jobs.length < MIN_JOBS_FOR_POST_PAGE ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${name} Recruitment 2026 | ${settings.branding.brandName}`,
      description,
      url: canonicalUrl,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { post } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ required: true })
  ]);
  const { name, jobs } = filterByPost(allJobs, post);

  if (!jobs || jobs.length === 0) {
    notFound();
  }

  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-post/${post}`);
  const guide = getPostEditorialGuide(name, jobs.length);

  return (
    <>
      <SiteStructuredData
        pageTitle={`${name} Recruitment & Career Opportunities 2026`}
        pageDescription={`Active government job notifications and preparation roadmap for ${name}.`}
        pagePath={`/jobs-by-post/${post}`}
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={`${name} Recruitment & Career Opportunities 2026`}
        badge={`Position: ${name}`}
        description={`Review verified Central and State notifications offering ${name} appointments. Compare eligibility rules, pay scales, exam stages, and official registration links.`}
        breadcrumbs={[
          { label: 'Govt Jobs', href: '/govt-jobs' },
          { label: name }
        ]}
        jobs={jobs}
        canonicalUrl={canonicalUrl}
        editorialGuide={guide}
        relatedTaxonomies={[
          { label: 'Bank Jobs', href: '/jobs-by-department/bank' },
          { label: 'Railway Jobs', href: '/jobs-by-department/railway' },
          { label: 'All Open Jobs', href: '/govt-jobs' }
        ]}
      />
    </>
  );
}
