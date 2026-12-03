import React from 'react';
import { Metadata } from 'next';
import { getAllJobs } from '@/lib/jobs-service';
import AllStatesPageClient from '@/components/AllStatesPageClient';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getStatesDirectoryEditorialGuide } from '@/lib/editorial-content';

const canonical = buildCanonicalUrl('/jobs-by-state');

export const metadata: Metadata = {
  title: 'Govt Jobs by State 2026 – All 28 States & 8 Union Territories Directory',
  description:
    'Browse Government Jobs across all 28 Indian States and 8 Union Territories. Verified State PSC portals (TSPSC, APPSC, MPSC, UPPSC, KPSC, BPSC), Police Boards, and domicile guides.',
  alternates: { canonical },
  openGraph: {
    title: `Govt Jobs by State 2026 – All 28 States & 8 UTs | ${SITE_CONFIG.brandName}`,
    description:
      'Official State Public Service Commission (PSC) portals, state police recruitments, and domicile rules across India.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    locale: 'en_IN',
    type: 'website'
  }
};

export default async function AllStatesPage() {
  const allJobs = getAllJobs();
  const guide = getStatesDirectoryEditorialGuide();

  return (
    <>
      <SiteStructuredData
        pageTitle="State Government Jobs & PSC Recruitments 2026"
        pageDescription="Pan-India directory of State PSC portals, domicile guidelines, and state-wise government job opportunities."
        pagePath="/jobs-by-state"
        faqs={guide.faqs}
      />
      <AllStatesPageClient initialJobs={allJobs} editorialGuide={guide} />
    </>
  );
}
