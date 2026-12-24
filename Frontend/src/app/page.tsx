import React from 'react';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  computeTaxonomies,
  fetchPublicJobs,
  fetchTrendingJobs,
  fetchPublicPageBySlug,
  fetchPublicSettings,
  fetchPublicStates
} from '@/lib/api-client';
import PortalClient from '@/components/PortalClient';
import { countByState, isAllIndia, toCardJob } from '@/lib/card-job';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getHomeEditorialGuide } from '@/lib/editorial-content';
import { EditorialGuideData } from '@/components/EditorialGuideSection';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [settings, homePage] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicPageBySlug('home')
  ]);
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/');
  const brand = settings.branding.brandName;
  const pick = (v: string | undefined, max: number) => (v && v.length <= max ? v : undefined);
  const title =
    pick(homePage?.seo?.metaTitle, 60) ||
    pick(settings.seo.defaultTitle, 60) ||
    `${brand} – Latest Government Jobs 2026 India`;
  const description =
    pick(homePage?.seo?.metaDescription, 160) ||
    pick(settings.seo.defaultDescription, 160) ||
    'Latest Central & State government jobs 2026 in India, checked against official notices. See eligibility, last dates and apply links, and get free job alerts.';
  const keywords = homePage?.seo?.keywords || settings.seo.defaultKeywords;
  const ogImg = homePage?.seo?.ogImage || settings.branding.ogImageUrl || '/opengraph-image';

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: settings.branding.brandName,
      locale: 'en_IN',
      type: 'website',
      images: [{ url: ogImg, width: 1200, height: 630, alt: settings.branding.brandName }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImg]
    }
  };
}

export default async function HomePage() {
  const [jobs, states, homePage, settings, trending] = await Promise.all([
    fetchPublicJobs(),
    fetchPublicStates(),
    fetchPublicPageBySlug('home'),
    fetchPublicSettings(),
    fetchTrendingJobs(6).catch(() => [])
  ]);

  const taxonomies = computeTaxonomies(jobs);
  const totalVacancies = jobs.reduce((sum, j) => sum + (j.totalVacancies || 0), 0);
  const fallbackGuide = getHomeEditorialGuide(jobs.length, totalVacancies);

  const editorialGuide: EditorialGuideData = homePage
    ? {
        eyebrow: homePage.eyebrow || fallbackGuide.eyebrow,
        mainHeading: homePage.mainHeading || fallbackGuide.mainHeading,
        quickAnswerTitle: homePage.quickAnswerTitle || fallbackGuide.quickAnswerTitle,
        quickAnswer: homePage.quickAnswer || fallbackGuide.quickAnswer,
        lastReviewed: homePage.lastReviewed || fallbackGuide.lastReviewed,
        keywords: homePage.keywords?.length ? homePage.keywords : fallbackGuide.keywords,
        sections: homePage.sections?.length ? homePage.sections : fallbackGuide.sections,
        checklistTitle: homePage.checklistTitle || fallbackGuide.checklistTitle,
        checklist: homePage.checklist?.length ? homePage.checklist : fallbackGuide.checklist,
        faqs: homePage.faqs?.length ? homePage.faqs : fallbackGuide.faqs
      }
    : fallbackGuide;

  return (
    <>
      <SiteStructuredData
        includeWebsiteSchema
        pageTitle={homePage?.seo?.metaTitle || settings.seo.defaultTitle}
        pageDescription={homePage?.seo?.metaDescription || settings.seo.defaultDescription}
        pagePath="/"
        faqs={editorialGuide.faqs}
        itemList={jobs.slice(0, 12).map((j) => ({
          name: j.title,
          url: `/jobs/${j.slug}`
        }))}
      />
      <PortalClient
        initialJobs={jobs.slice(0, 6).map(toCardJob)}
        stats={{
          totalJobs: jobs.length,
          totalVacancies,
          totalDepartments: taxonomies.departments.length,
          byState: countByState(jobs),
          allIndia: jobs.filter(isAllIndia).length
        }}
        trendingJobs={trending.map(toCardJob)}
        editorialGuide={editorialGuide}
        totalStatesCount={states.length}
      />
    </>
  );
}
