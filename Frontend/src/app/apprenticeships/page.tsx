import React from 'react';
import { Metadata } from 'next';
import { ogImages } from '@/lib/og';
import { buildAbsoluteUrl, fetchPublicJobs, fetchPublicSettings } from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { isApprenticeship } from '@/lib/programs';
import { getApprenticeshipGuide } from '@/lib/program-guides';

export const dynamic = 'force-dynamic';

const PATH = '/apprenticeships';
const TITLE = 'Apprenticeships 2026: ITI, Diploma & Graduate Apprentice';
const DESCRIPTION = 'Open PSU, railway and government apprentice notices for ITI, diploma and graduate candidates, with seats, stipend, last date and official links.';

async function loadJobs() {
  const jobs = await fetchPublicJobs({ limit: 250 });
  return jobs.filter(isApprenticeship);
}

export async function generateMetadata(): Promise<Metadata> {
  const [settings, jobs] = await Promise.all([fetchPublicSettings(), loadJobs()]);
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, PATH);
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical },
    robots: jobs.length ? undefined : { index: false, follow: true },
    openGraph: {
      title: `${TITLE} | ${settings.branding.brandName}`,
      description: DESCRIPTION,
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website',
      images: ogImages(settings)
    }
  };
}

export default async function Page() {
  const [jobs, settings] = await Promise.all([loadJobs(), fetchPublicSettings()]);
  const guide = getApprenticeshipGuide(jobs.length);
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, PATH);

  return (
    <>
      <SiteStructuredData
        pageTitle={TITLE}
        pageDescription={DESCRIPTION}
        pagePath={PATH}
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={TITLE}
        badge="Apprenticeships"
        description={DESCRIPTION}
        breadcrumbs={[{ label: 'Apprenticeships' }]}
        jobs={jobs}
        canonicalUrl={canonical}
        editorialGuide={guide}
        relatedTaxonomies={[{ label: 'Internships', href: '/internships' }, { label: 'ITI Jobs', href: '/jobs-by-qualification/iti' }, { label: 'Diploma Jobs', href: '/jobs-by-qualification/diploma' }, { label: 'All Open Jobs', href: '/govt-jobs' }]}
      />
    </>
  );
}
