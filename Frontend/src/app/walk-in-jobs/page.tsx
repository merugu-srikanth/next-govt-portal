import React from 'react';
import { ogImages } from '@/lib/og';
import { Metadata } from 'next';
import { buildAbsoluteUrl, fetchPublicJobs, fetchPublicSettings } from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getWalkInEditorialGuide } from '@/lib/editorial-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/walk-in-jobs');
  return {
    title: 'Walk-in Interview Govt Jobs 2026',
    description:
      'Find direct walk-in interview government jobs and PSU apprentice openings in research labs, hospitals, and public sector enterprises without lengthy written exams.',
    alternates: { canonical },
    openGraph: {
      title: `Walk-in Interview Govt Jobs 2026 | ${settings.branding.brandName}`,
      description: 'Direct government walk-in interviews, apprenticeships, and document verification playbook.',
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function WalkInJobsPage() {
  const [jobs, settings] = await Promise.all([
    fetchPublicJobs({ isWalkIn: true, limit: 250 }),
    fetchPublicSettings()
  ]);
  const guide = getWalkInEditorialGuide();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/walk-in-jobs');

  return (
    <>
      <SiteStructuredData
        pageTitle="Walk-in Interviews & Direct Government Recruitments 2026"
        pageDescription="Direct walk-in interview government jobs and PSU apprenticeships across India."
        pagePath="/walk-in-jobs"
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title="Walk-in Interviews & Direct Government Recruitments 2026"
        badge="Direct Selection / Walk-in"
        description="Discover immediate public sector engagements and apprenticeship programs across leading PSUs, research laboratories, and healthcare institutions where candidates appear directly for document verification and interviews."
        breadcrumbs={[{ label: 'Walk-in Jobs' }]}
        jobs={jobs}
        canonicalUrl={canonical}
        editorialGuide={guide}
        relatedTaxonomies={[
          { label: 'PSU Jobs', href: '/jobs-by-department/psu' },
          { label: 'Diploma Jobs', href: '/jobs-by-qualification/diploma' },
          { label: 'All Open Jobs', href: '/govt-jobs' }
        ]}
      />
    </>
  );
}
