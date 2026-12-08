import { fitTitle } from '@/lib/seo-title';
import React from 'react';
import { ogImages } from '@/lib/og';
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
  const brand = settings.branding.brandName;
  const cmsTitle = cmsPage?.seo?.metaTitle;
  const fitted = fitTitle(
    cmsTitle && `${cmsTitle} | ${brand}`.length <= 60 ? cmsTitle : 'Latest Govt Jobs 2026 – Apply Online',
    brand
  );
  const title = fitted.full;
  const description =
    cmsPage?.seo?.metaDescription ||
    'Browse verified Central and State government job notifications accepting online applications. Check eligibility, salary, exam dates, and official apply links.';

  return {
    title: fitted.title,
    description,
    keywords: cmsPage?.seo?.keywords,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function GovtJobsPage({
  searchParams
}: {
  searchParams: Promise<{ state?: string | string[] }>;
}) {
  const { state } = await searchParams;
  const initialState = typeof state === 'string' ? state.toLowerCase().trim() : '';
  const [jobs, cmsPage, settings] = await Promise.all([
    // A state picked on the map shows all of that state's notifications; the plain page lists open ones.
    fetchPublicJobs(initialState ? { limit: 250 } : { status: 'Open', limit: 250 }),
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
          `Welcome to the active recruitment index on ${settings.branding.brandName}. Every Central and State government notification below is checked by our editorial team and includes verified eligibility criteria, salary ranges, and direct official links.`
        }
        breadcrumbs={[{ label: 'Govt Jobs' }]}
        jobs={jobs}
        canonicalUrl={canonical}
        editorialGuide={guide}
        showStateFilter
        initialState={initialState}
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
