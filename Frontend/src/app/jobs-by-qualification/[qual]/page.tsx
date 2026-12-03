import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getAllJobs, getJobsByQualification, slugify } from '@/lib/jobs-service';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getQualificationEditorialGuide } from '@/lib/editorial-content';

interface QualificationPageProps {
  params: Promise<{ qual: string }>;
}

export async function generateStaticParams() {
  const jobs = getAllJobs();
  const quals = new Set<string>();
  jobs.forEach((job) => {
    job.qualifications.forEach((q) => quals.add(slugify(q)));
  });
  return Array.from(quals).map((qual) => ({ qual }));
}

export async function generateMetadata({ params }: QualificationPageProps): Promise<Metadata> {
  const { qual } = await params;
  const { name } = getJobsByQualification(qual);
  const title = `Govt Jobs for ${name} 2026 – Eligible Vacancies, Salary & Apply Links`;
  const description = `Discover verified Central & State Government jobs open for ${name} candidates in 2026. Check age limits, salary structure, exam pattern, and official links.`;
  const canonicalUrl = buildCanonicalUrl(`/jobs-by-qualification/${qual}`);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `Govt Jobs for ${name} 2026 | ${SITE_CONFIG.brandName}`,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.brandName,
      type: 'website'
    }
  };
}

export default async function QualificationPage({ params }: QualificationPageProps) {
  const { qual } = await params;
  const { name, jobs } = getJobsByQualification(qual);

  if (!jobs || jobs.length === 0) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(`/jobs-by-qualification/${qual}`);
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
