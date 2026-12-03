import React from 'react';
import { Metadata } from 'next';
import { getAllJobs, getAllTaxonomies } from '@/lib/jobs-service';
import PortalClient from '@/components/PortalClient';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getHomeEditorialGuide } from '@/lib/editorial-content';

export const metadata: Metadata = {
  title: `${SITE_CONFIG.brandName} – Latest Government Jobs 2026 | Exam Guides & Official Links`,
  description:
    'Search verified Central and State Government job notifications across SSC, UPSC, Railways, Banking, Police, and State PSCs with clear eligibility, salary tables, syllabus tips, and direct official links.',
  alternates: {
    canonical: buildCanonicalUrl('/')
  },
  openGraph: {
    title: `${SITE_CONFIG.brandName} – National Government Jobs & Career Guide 2026`,
    description:
      'Discover latest Central and State Government recruitment notifications with humanized exam roadmaps, eligibility checklists, and official apply links.',
    url: buildCanonicalUrl('/'),
    siteName: SITE_CONFIG.brandName,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: SITE_CONFIG.defaultOgImage,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.brandName} – Government Jobs Portal`
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.brandName} – Latest Government Jobs 2026`,
    description:
      'Verified Central & State Government job notifications, eligibility checklists, and career guides across India.',
    images: [SITE_CONFIG.defaultOgImage]
  }
};

export default function HomePage() {
  const jobs = getAllJobs();
  const taxonomies = getAllTaxonomies();
  const totalVacancies = jobs.reduce((sum, j) => sum + (j.totalVacancies || 0), 0);
  const editorialGuide = getHomeEditorialGuide(jobs.length, totalVacancies);

  return (
    <>
      <SiteStructuredData
        includeWebsiteSchema
        pageTitle={`${SITE_CONFIG.brandName} – Latest Government Jobs 2026`}
        pageDescription="Verified Central and State Government job notifications, eligibility guides, and direct official links across India."
        pagePath="/"
        faqs={editorialGuide.faqs}
        itemList={jobs.slice(0, 12).map((j) => ({
          name: j.title,
          url: `/jobs/${j.slug}`
        }))}
      />
      <PortalClient
        initialJobs={jobs}
        taxonomies={taxonomies}
        editorialGuide={editorialGuide}
      />
    </>
  );
}
