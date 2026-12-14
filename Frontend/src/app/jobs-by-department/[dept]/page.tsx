import { fitTitle } from '@/lib/seo-title';
import React from 'react';
import { ogImages } from '@/lib/og';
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

/** Departments we link to from menus: show a friendly page even with no open jobs. */
const KNOWN_DEPARTMENTS: Record<string, string> = {
  ssc: 'SSC',
  upsc: 'UPSC',
  railway: 'Railway',
  bank: 'Bank',
  defencepolice: 'Defence & Police',
  'state-psc': 'State PSC',
  psu: 'PSU',
  teaching: 'Teaching',
  education: 'Education',
  medical: 'Medical',
  health: 'Health',
  research: 'Research',
  judicial: 'Judicial',
  'post-office': 'Post Office'
};

function resolveDepartment(allJobs: Parameters<typeof filterByDepartment>[0], dept: string) {
  const found = filterByDepartment(allJobs, dept);
  const known = KNOWN_DEPARTMENTS[dept.toLowerCase()];
  return { ...found, name: found.jobs.length ? found.name : known || found.name, known: Boolean(known) };
}

interface DepartmentPageProps {
  params: Promise<{ dept: string }>;
}

export async function generateMetadata({ params }: DepartmentPageProps): Promise<Metadata> {
  const { dept } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ required: true })
  ]);
  const { name, jobs } = resolveDepartment(allJobs, dept);
  const title = `${name} Recruitment 2026 – Latest Vacancies, Syllabus & Apply Online`;
  const description = `Explore verified ${name} recruitment notifications for 2026. Review eligibility rules, salary scales, selection stages, and direct official application links.`;
  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-department/${dept}`);

  return {
    title: fitTitle(title, settings.branding.brandName).title,
    description,
    alternates: { canonical: canonicalUrl },
    // No open jobs right now: keep the page useful for visitors but out of the index.
    ...(jobs.length === 0 || dept === 'others' ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${name} Recruitment 2026 | ${settings.branding.brandName}`,
      description,
      url: canonicalUrl,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const { dept } = await params;
  const [settings, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ required: true })
  ]);
  const { name, jobs, known } = resolveDepartment(allJobs, dept);

  if (jobs.length === 0 && !known) {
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
        emptyStateMessage={`No ${name} notifications are open right now. New ones are added as soon as they are officially released — check All Govt Jobs below or turn on free job alerts.`}
        relatedTaxonomies={[
          { label: 'Graduates', href: '/jobs-by-qualification/graduate' },
          { label: '10th Pass', href: '/jobs-by-qualification/10th-pass' },
          { label: 'All Open Jobs', href: '/govt-jobs' }
        ]}
      />
    </>
  );
}
