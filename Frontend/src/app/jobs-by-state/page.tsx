import React from 'react';
import { ogImages } from '@/lib/og';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  fetchPublicJobs,
  fetchPublicSettings,
  fetchPublicStates,
  filterByState
} from '@/lib/api-client';
import AllStatesPageClient from '@/components/AllStatesPageClient';
import { toCardJob } from '@/lib/card-job';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getStatesDirectoryEditorialGuide } from '@/lib/editorial-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/jobs-by-state');
  return {
    title: 'State Govt Jobs 2026 – All States & UTs',
    description:
      'Government jobs in all 28 States and 8 UTs: State PSC portals (TSPSC, APPSC, MPSC, UPPSC, KPSC, BPSC), police boards and domicile rules in one place.',
    alternates: { canonical },
    openGraph: {
      title: `Govt Jobs by State 2026 | ${settings.branding.brandName}`,
      description: 'Official State Public Service Commission (PSC) portals, state police recruitments, and domicile rules across India.',
      url: canonical,
      siteName: settings.branding.brandName,
      locale: 'en_IN',
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function AllStatesPage() {
  const [allJobs, states] = await Promise.all([
    fetchPublicJobs(),
    fetchPublicStates()
  ]);
  // Counted from the published jobs, the same way as on each state's own page
  const statesWithCounts = states.map((s) => {
    const { jobs } = filterByState(allJobs, s.slug);
    return { ...s, activeJobsCount: jobs.length, totalVacancies: jobs.reduce((sum, j) => sum + (j.totalVacancies || 0), 0).toLocaleString('en-IN') };
  });
  const guide = getStatesDirectoryEditorialGuide();

  return (
    <>
      <SiteStructuredData
        pageTitle="State Government Jobs & PSC Recruitments 2026"
        pageDescription="Pan-India directory of State PSC portals, domicile guidelines, and state-wise government job opportunities."
        pagePath="/jobs-by-state"
        faqs={guide.faqs}
      />
      <AllStatesPageClient initialJobs={allJobs.slice(0, 20).map(toCardJob)} totalJobs={allJobs.length} totalVacancies={allJobs.reduce((sum, j) => sum + (j.totalVacancies || 0), 0)} states={statesWithCounts} editorialGuide={guide} />
    </>
  );
}
