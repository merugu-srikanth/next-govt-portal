import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  fetchPublicJobs,
  fetchPublicSettings,
  filterByDepartment
} from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getDepartmentEditorialGuide } from '@/lib/editorial-content';

export const dynamic = 'force-dynamic';

interface DepartmentPageProps {
  params: Promise<{ dept: string }>;
}

export async function generateMetadata({ params }: DepartmentPageProps): Promise<Metadata> {
  const { dept } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ limit: 250 })
  ]);
  const { name } = filterByDepartment(allJobs, dept);
  const title = `${name} Recruitment 2026 – Latest Vacancies, Syllabus & Apply Online`;
  const description = `Explore verified ${name} recruitment notifications for 2026. Review eligibility rules, salary scales, selection stages, and direct official application links.`;
  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-department/${dept}`);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${name} Recruitment 2026 | ${settings.branding.brandName}`,
      description,
      url: canonicalUrl,
      siteName: settings.branding.brandName,
      type: 'website'
    }
  };
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const { dept } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ limit: 250 })
  ]);
  const { name, jobs } = filterByDepartment(allJobs, dept);

  if (!jobs || jobs.length === 0) {
    notFound();
  }

  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-department/${dept}`);
  const guide = getDepartmentEditorialGuide(name, jobs.length);

  return (
    <>
      <SiteStructuredData
        pageTitle={`${name} Recruitment 2026`}
        pageDescription={`Active ${name} job openings, exam strategy, and official apply links.`}
        pagePath={`/jobs-by-department/${dept}`}
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={`${name} Recruitment 2026 – Latest Vacancies & Notifications`}
        badge={`Department: ${name}`}
        description={`Browse official career notifications, exam schedules, and recruitment drives under ${name}. Review age cutoffs, pay levels, selection stages, and direct official links before submitting your application.`}
        breadcrumbs={[
          { label: 'Departments', href: '/jobs-by-department' },
          { label: name }
        ]}
        jobs={jobs}
        canonicalUrl={canonicalUrl}
        editorialGuide={guide}
        relatedTaxonomies={[
          { label: 'Graduates', href: '/jobs-by-qualification/graduate' },
          { label: '10th Pass', href: '/jobs-by-qualification/10th-pass' },
          { label: 'All Open Jobs', href: '/govt-jobs' }
        ]}
      />
    </>
  );
}
