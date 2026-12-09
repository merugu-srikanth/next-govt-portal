import React from 'react';
import { Metadata } from 'next';
import { ogImages } from '@/lib/og';
import { buildAbsoluteUrl, fetchPublicJobs, fetchPublicSettings } from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { isInternship } from '@/lib/programs';
import { getInternshipGuide } from '@/lib/program-guides';

export const dynamic = 'force-dynamic';

const PATH = '/internships';
const TITLE = 'Government Internships 2026';
const DESCRIPTION = 'Open government, PSU and research internships with stipend, eligibility, last date and official apply links.';

async function loadJobs() {
  const jobs = await fetchPublicJobs({ limit: 250 });
  return jobs.filter(isInternship);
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
  const guide = getInternshipGuide(jobs.length);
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
        badge="Internships"
        description={DESCRIPTION}
        breadcrumbs={[{ label: 'Internships' }]}
        jobs={jobs}
        canonicalUrl={canonical}
        editorialGuide={guide}
        relatedTaxonomies={[{ label: 'Apprenticeships', href: '/apprenticeships' }, { label: 'Graduate Jobs', href: '/jobs-by-qualification/graduate' }, { label: 'All Open Jobs', href: '/govt-jobs' }]}
      />
    </>
  );
}
