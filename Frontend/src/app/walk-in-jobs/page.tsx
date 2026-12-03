import React from 'react';
import { Metadata } from 'next';
import { getWalkInJobs } from '@/lib/jobs-service';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getWalkInEditorialGuide } from '@/lib/editorial-content';

const canonical = buildCanonicalUrl('/walk-in-jobs');

export const metadata: Metadata = {
  title: 'Walk-in Interview Govt Jobs 2026 – Direct Recruitment & PSU Apprenticeships',
  description:
    'Find direct walk-in interview government jobs and PSU apprentice openings in research labs, hospitals, and public sector enterprises without lengthy written exams.',
  alternates: { canonical },
  openGraph: {
    title: `Walk-in Interview Govt Jobs 2026 | ${SITE_CONFIG.brandName}`,
    description:
      'Direct government walk-in interviews, apprenticeships, and document verification playbook.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function WalkInJobsPage() {
  const jobs = getWalkInJobs();
  const guide = getWalkInEditorialGuide();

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
