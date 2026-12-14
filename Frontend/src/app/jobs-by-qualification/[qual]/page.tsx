import { fitTitle } from '@/lib/seo-title';
import React from 'react';
import { ogImages } from '@/lib/og';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  fetchPublicJobs,
  fetchPublicSettings,
  filterByQualification
} from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getQualificationEditorialGuide } from '@/lib/editorial-content';

export const dynamic = 'force-dynamic';

interface QualificationPageProps {
  params: Promise<{ qual: string }>;
}

export async function generateMetadata({ params }: QualificationPageProps): Promise<Metadata> {
  const { qual } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ required: true })
  ]);
  const { name } = filterByQualification(allJobs, qual);
  const title = `Govt Jobs for ${name} 2026 – Eligible Vacancies, Salary & Apply Links`;
  const description = `Discover verified Central & State Government jobs open for ${name} candidates in 2026. Check age limits, salary structure, exam pattern, and official links.`;
  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-qualification/${qual}`);

  return {
    title: fitTitle(title, settings.branding.brandName).title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `Govt Jobs for ${name} 2026 | ${settings.branding.brandName}`,
      description,
      url: canonicalUrl,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function QualificationPage({ params }: QualificationPageProps) {
  const { qual } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ required: true })
  ]);
  const { name, jobs } = filterByQualification(allJobs, qual);

  if (!jobs || jobs.length === 0) {
    notFound();
  }

  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-qualification/${qual}`);
  const guide = getQualificationEditorialGuide(name, jobs.length);

  return (
    <>
      <SiteStructuredData
        pageTitle={`Govt Jobs for ${name} Candidates 2026`}
        pageDescription={`Central and State government recruitments eligible for ${name} holders.`}
        pagePath={`/jobs-by-qualification/${qual}`}
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={`Govt Jobs for ${name} Candidates 2026`}
        badge={`Qualification: ${name}`}
        description={`Browse verified Central and State government openings where ${name} is an eligible educational benchmark. Compare post responsibilities, age relaxations, pay levels, and official registration portals.`}
        breadcrumbs={[
          { label: 'Govt Jobs', href: '/govt-jobs' },
          { label: name }
        ]}
        jobs={jobs}
        canonicalUrl={canonicalUrl}
        editorialGuide={guide}
        relatedTaxonomies={[
          { label: 'Railway Jobs', href: '/jobs-by-department/railway' },
          { label: 'Bank Jobs', href: '/jobs-by-department/bank' },
          { label: 'UPSC Jobs', href: '/jobs-by-department/upsc' },
          { label: 'SSC Jobs', href: '/jobs-by-department/ssc' }
        ]}
      />
    </>
  );
}
