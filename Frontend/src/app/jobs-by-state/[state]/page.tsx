import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getAllJobs, getJobsByState, slugify } from '@/lib/jobs-service';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { ALL_INDIAN_STATES } from '@/data/states-data';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getDepartmentEditorialGuide, getStateEditorialGuide } from '@/lib/editorial-content';

interface StatePageProps {
  params: Promise<{ state: string }>;
}

export async function generateStaticParams() {
  const jobs = getAllJobs();
  const states = new Set<string>();

  jobs.forEach((job) => {
    job.state.forEach((s) => states.add(slugify(s)));
  });

  ALL_INDIAN_STATES.forEach((s) => states.add(s.slug));

  return Array.from(states).map((state) => ({ state }));
}

export async function generateMetadata({ params }: StatePageProps): Promise<Metadata> {
  const { state } = await params;
  const stateSlug = slugify(state);

  if (stateSlug === 'all-india') {
    const canonicalUrl = buildCanonicalUrl('/jobs-by-state/all-india');
    return {
      title: 'All India Central Government Jobs 2026 – Pan-India Vacancies',
      description:
        'Explore All-India Central Government notifications open to candidates across all 28 states and 8 union territories (UPSC, SSC, Railways, Banking, PSUs).',
      alternates: { canonical: canonicalUrl },
      openGraph: {
        title: `All India Central Government Jobs 2026 | ${SITE_CONFIG.brandName}`,
        description: 'Pan-India Central Government job notifications and official apply links.',
        url: canonicalUrl,
        siteName: SITE_CONFIG.brandName,
        type: 'website'
      }
    };
  }

  const stateMeta = ALL_INDIAN_STATES.find((s) => s.slug === stateSlug);
  const { name: dbName, jobs: stateJobs } = getJobsByState(state);
  const displayName = stateMeta ? stateMeta.name : dbName;
  const canonicalUrl = buildCanonicalUrl(`/jobs-by-state/${stateSlug}`);

  const title = `Govt Jobs in ${displayName} 2026 – ${stateMeta?.pscName || 'State PSC'}, Eligibility & Apply Links`;
  const description = `Explore government job notifications, ${stateMeta?.pscName || 'State PSC'} exam updates, domicile guidelines, and preparation strategies for ${displayName} aspirants in 2026.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    // Prevent thin/duplicate indexing if a state currently has 0 state-specific listings
    ...(stateJobs.length === 0 ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `Govt Jobs in ${displayName} 2026 | ${SITE_CONFIG.brandName}`,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.brandName,
      type: 'website'
    }
  };
}

export default async function StatePage({ params }: StatePageProps) {
  const { state } = await params;
  const stateSlug = slugify(state);
  const allJobs = getAllJobs();

  if (stateSlug === 'all-india') {
    const allIndiaJobs = allJobs.filter((j) =>
      j.state.some((s) => slugify(s) === 'all-india')
    );
    const canonicalUrl = buildCanonicalUrl('/jobs-by-state/all-india');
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

  const stateMeta = ALL_INDIAN_STATES.find((s) => s.slug === stateSlug);
  const { name: dbName, jobs: stateJobs } = getJobsByState(state);
  const displayName = stateMeta ? stateMeta.name : dbName;

  if (!stateMeta && (!stateJobs || stateJobs.length === 0)) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(`/jobs-by-state/${stateSlug}`);
  const guide = getStateEditorialGuide(displayName, stateMeta, stateJobs.length);

  const description = stateMeta
    ? `Explore ${stateMeta.pscName} (${stateMeta.pscFullName}) recruitment notifications, regional eligibility rules, and career roadmaps for ${displayName}. Check active state openings below or browse All-India Central jobs accessible from ${stateMeta.capital} and across ${displayName}.`
    : `Explore verified state and regional government job openings in ${displayName}. Review eligibility requirements, age limits, and official apply links.`;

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
