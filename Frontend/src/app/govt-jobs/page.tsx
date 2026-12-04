import React from 'react';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  fetchPublicJobs,
  fetchPublicPageBySlug,
  fetchPublicSettings
} from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getGovtJobsEditorialGuide } from '@/lib/editorial-content';
import { EditorialGuideData } from '@/components/EditorialGuideSection';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [settings, cmsPage] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicPageBySlug('govt-jobs')
  ]);
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/govt-jobs');
  const title =
    cmsPage?.seo?.metaTitle ||
    'Latest Government Jobs 2026 – Apply Online for Active Sarkari Recruitments';
  const description =
    cmsPage?.seo?.metaDescription ||
    'Browse verified Central and State government job notifications accepting online applications. Check eligibility, salary, exam dates, and official apply links.';

  return {
    title,
    description,
    keywords: cmsPage?.seo?.keywords,
    alternates: { canonical },
    openGraph: {
      title: `${title} | ${settings.branding.brandName}`,
      description,
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website'
    }
  };
}

export default async function GovtJobsPage() {
  const [jobs, cmsPage, settings] = await Promise.all([
    fetchPublicJobs({ status: 'Open', limit: 250 }),
    fetchPublicPageBySlug('govt-jobs'),
    fetchPublicSettings()
  ]);

  const fallbackGuide = getGovtJobsEditorialGuide(jobs.length);
  const guide: EditorialGuideData = cmsPage
    ? {
        eyebrow: cmsPage.eyebrow || fallbackGuide.eyebrow,
        mainHeading: cmsPage.mainHeading || fallbackGuide.mainHeading,
        quickAnswerTitle: cmsPage.quickAnswerTitle || fallbackGuide.quickAnswerTitle,
        quickAnswer: cmsPage.quickAnswer || fallbackGuide.quickAnswer,
        lastReviewed: cmsPage.lastReviewed || fallbackGuide.lastReviewed,
        keywords: cmsPage.keywords?.length ? cmsPage.keywords : fallbackGuide.keywords,
        sections: cmsPage.sections?.length ? cmsPage.sections : fallbackGuide.sections,
        checklistTitle: fallbackGuide.checklistTitle,
        checklist: fallbackGuide.checklist,
        faqs: cmsPage.faqs?.length ? cmsPage.faqs : fallbackGuide.faqs
      }
    : fallbackGuide;

  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/govt-jobs');

  return (
    <>
      <SiteStructuredData
        pageTitle={cmsPage?.seo?.metaTitle || 'Latest Government Jobs 2026'}
        pageDescription={cmsPage?.seo?.metaDescription || 'Active Central and State government recruitment notifications with official apply links.'}
        pagePath="/govt-jobs"
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={cmsPage?.mainHeading || 'Latest Government Jobs 2026 – Apply Online for Active Recruitments'}
        badge={cmsPage?.eyebrow || 'Active Applications Open'}
        description={
          cmsPage?.subtitle ||
          `Welcome to the active recruitment index on ${settings.branding.brandName}. Every Central and State government notification below is admin-approved and includes verified eligibility criteria, salary ranges, and direct official links.`
        }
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
