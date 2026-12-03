import React from 'react';
import { Metadata } from 'next';
import { getJobsByStatus } from '@/lib/jobs-service';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getGovtJobsEditorialGuide } from '@/lib/editorial-content';

const canonical = buildCanonicalUrl('/govt-jobs');

export const metadata: Metadata = {
  title: 'Latest Government Jobs 2026 – Apply Online for Active Sarkari Recruitments',
  description:
    'Browse verified Central and State government job notifications accepting online applications in 2026. Check eligibility, salary, exam dates, and official apply links.',
  alternates: { canonical },
  openGraph: {
    title: `Latest Government Jobs 2026 | ${SITE_CONFIG.brandName}`,
    description:
      'Active Central and State recruitment notifications with clear eligibility, fee tables, and direct official links.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function GovtJobsPage() {
  const jobs = getJobsByStatus('Open');
  const guide = getGovtJobsEditorialGuide(jobs.length);

  return (
    <>
      <SiteStructuredData
        pageTitle="Latest Government Jobs 2026"
        pageDescription="Active Central and State government recruitment notifications with official apply links."
        pagePath="/govt-jobs"
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title="Latest Government Jobs 2026 – Apply Online for Active Recruitments"
        badge="Active Applications Open"
        description="Welcome to the active recruitment index on Sarkari Job Hub. Every Central and State government notification below includes verified eligibility criteria, post-wise vacancy distribution, salary ranges, and direct links to the official recruiting website."
        breadcrumbs={[{ label: 'Govt Jobs' }]}
        jobs={jobs}
        canonicalUrl={canonical}
        editorialGuide={guide}
        relatedTaxonomies={[
          { label: 'Bank Jobs', href: '/jobs-by-department/bank' },
          { label: 'Railways (RRB)', href: '/jobs-by-department/railway' },
          { label: 'UPSC Exams', href: '/jobs-by-department/upsc' },
          { label: 'SSC Recruitments', href: '/jobs-by-department/ssc' },
          { label: 'Graduates', href: '/jobs-by-qualification/graduate' },
          { label: '10th Pass', href: '/jobs-by-qualification/10th-pass' }
        ]}
      />
    </>
  );
}
