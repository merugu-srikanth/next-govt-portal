import { fitTitle } from '@/lib/seo-title';
import React from 'react';
import { ogImages } from '@/lib/og';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import {
  buildAbsoluteUrl,
  fetchPublicJobs,
  fetchPublicSettings,
  fetchPublicStates,
  filterByState,
  slugify
} from '@/lib/api-client';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { getDepartmentEditorialGuide, getStateEditorialGuide } from '@/lib/editorial-content';
import { StateInfo } from '@/data/states-data';

export const dynamic = 'force-dynamic';

interface StatePageProps {
  params: Promise<{ state: string }>;
}

export async function generateMetadata({ params }: StatePageProps): Promise<Metadata> {
  const { state } = await params;
  const stateSlug = slugify(state);
  const [settings, states, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicStates(),
    fetchPublicJobs({ required: true })
  ]);

  if (stateSlug === 'all-india') {
    const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, '/jobs-by-state/all-india');
    return {
      title: fitTitle('All India Central Govt Jobs 2026', settings.branding.brandName).title,
      description:
        'Explore All-India Central Government notifications open to candidates across all 28 states and 8 union territories (UPSC, SSC, Railways, Banking, PSUs).',
      alternates: { canonical: canonicalUrl },
      openGraph: {
        title: `All India Central Government Jobs 2026 | ${settings.branding.brandName}`,
        description: 'Pan-India Central Government job notifications and official apply links.',
        url: canonicalUrl,
        siteName: settings.branding.brandName,
        type: 'website', images: ogImages(settings)
      }
    };
  }

  const stateMeta = states.find((s) => s.slug === stateSlug);
  const { name: dbName, jobs: stateJobs } = filterByState(allJobs, state);
  const displayName = stateMeta ? stateMeta.name : dbName;
  const canonicalUrl = buildAbsoluteUrl(
    settings.seo.siteUrl,
    stateMeta?.seo?.canonicalUrl || `/jobs-by-state/${stateSlug}`
  );

  const title =
    stateMeta?.seo?.metaTitle ||
    `Govt Jobs in ${displayName} 2026 – ${stateMeta?.pscName || 'State PSC'}, Eligibility & Apply Links`;
  const description =
    stateMeta?.seo?.metaDescription ||
    `Explore government job notifications, ${stateMeta?.pscName || 'State PSC'} exam updates, domicile guidelines, and preparation strategies for ${displayName} aspirants in 2026.`;

  return {
    title: fitTitle(title, settings.branding.brandName).title,
    description,
    keywords: stateMeta?.seo?.keywords,
    alternates: { canonical: canonicalUrl },
    ...(stateJobs.length === 0 || stateMeta?.seo?.noIndex
      ? { robots: { index: false, follow: true } }
      : {}),
    openGraph: {
      title: `${title} | ${settings.branding.brandName}`,
      description,
      url: canonicalUrl,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function StatePage({ params }: StatePageProps) {
  const { state } = await params;
  const stateSlug = slugify(state);
  const [settings, states, allJobs] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicStates(),
    fetchPublicJobs({ required: true })
  ]);

  if (stateSlug === 'all-india') {
    const allIndiaJobs = allJobs.filter((j) =>
      j.state.some((s) => slugify(s) === 'all-india')
    );
    const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, '/jobs-by-state/all-india');
    const guide = getDepartmentEditorialGuide('All India Central Government', allIndiaJobs.length);

    return (
      <>
        <SiteStructuredData
          pageTitle="All India Central Government Jobs 2026"
          pageDescription="Pan-India Central Government vacancies open to eligible applicants across every state."
          pagePath="/jobs-by-state/all-india"
          faqs={guide.faqs}
          itemList={allIndiaJobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
        />
        <ArchiveLayout
          title="All India Central Government Jobs 2026"
          badge="Pan-India Eligibility"
          description="Browse Central Ministries, UPSC, SSC, Railways, Public Sector Banks, and Autonomous Research notifications open to eligible citizens from every Indian state and union territory."
          breadcrumbs={[
            { label: 'All 28 States Directory', href: '/jobs-by-state' },
            { label: 'All India Central Jobs' }
          ]}
          jobs={allIndiaJobs}
          canonicalUrl={canonicalUrl}
          editorialGuide={guide}
          relatedTaxonomies={[
            { label: 'State PSC Directory', href: '/jobs-by-state' },
            { label: 'Railway Jobs', href: '/jobs-by-department/railway' },
            { label: 'SSC Jobs', href: '/jobs-by-department/ssc' },
            { label: 'Graduates', href: '/jobs-by-qualification/graduate' }
          ]}
        />
      </>
    );
  }

  const stateMeta = states.find((s) => s.slug === stateSlug);
  const { name: dbName, jobs: stateJobs } = filterByState(allJobs, state);
  const displayName = stateMeta ? stateMeta.name : dbName;

  if (!stateMeta && (!stateJobs || stateJobs.length === 0)) {
    notFound();
  }

  const canonicalUrl = buildAbsoluteUrl(settings.seo.siteUrl, `/jobs-by-state/${stateSlug}`);
  const guide = getStateEditorialGuide(
    displayName,
    stateMeta as unknown as StateInfo | undefined,
    stateJobs.length
  );

  const description =
    stateMeta?.description ||
    (stateMeta
      ? `Explore ${stateMeta.pscName} (${stateMeta.pscFullName}) recruitment notifications, regional eligibility rules, and career roadmaps for ${displayName}. Check active state openings below or browse All-India Central jobs accessible from ${stateMeta.capital}.`
      : `Explore verified state and regional government job openings in ${displayName}.`);

  return (
    <>
      <SiteStructuredData
        pageTitle={`Government Jobs in ${displayName} 2026`}
        pageDescription={description}
        pagePath={`/jobs-by-state/${stateSlug}`}
        faqs={guide.faqs}
        itemList={stateJobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={`Government Jobs in ${displayName} 2026`}
        badge={`State Hub: ${displayName}`}
        description={description}
        breadcrumbs={[
          { label: 'All 28 States Directory', href: '/jobs-by-state' },
          { label: displayName }
        ]}
        jobs={stateJobs}
        canonicalUrl={canonicalUrl}
        editorialGuide={guide}
        emptyStateMessage={`No state-cadre notifications are currently active for ${displayName} in this cycle. Check All-India Central Jobs or read the ${displayName} PSC guide below.`}
        relatedTaxonomies={[
          { label: 'All 28 States Directory', href: '/jobs-by-state' },
          { label: 'All India Central Jobs', href: '/jobs-by-state/all-india' },
          { label: 'Graduates', href: '/jobs-by-qualification/graduate' },
          { label: 'Open Jobs', href: '/govt-jobs' }
        ]}
      />
    </>
  );
}
