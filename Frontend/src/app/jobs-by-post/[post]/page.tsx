import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getAllJobs, getJobsByPost, slugify } from '@/lib/jobs-service';
import ArchiveLayout from '@/components/ArchiveLayout';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';
import { getPostEditorialGuide } from '@/lib/editorial-content';

interface PostPageProps {
  params: Promise<{ post: string }>;
}

export async function generateStaticParams() {
  const jobs = getAllJobs();
  const posts = new Set<string>();
  jobs.forEach((job) => {
    job.postNames.forEach((p) => posts.add(slugify(p)));
  });
  return Array.from(posts).map((post) => ({ post }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { post } = await params;
  const { name } = getJobsByPost(post);
  const title = `${name} Recruitment 2026 – Job Profile, Eligibility & Apply Online`;
  const description = `Find active government notifications hiring for ${name} posts in 2026. Review educational eligibility, pay scale, selection pipeline, and verified official links.`;
  const canonicalUrl = buildCanonicalUrl(`/jobs-by-post/${post}`);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${name} Recruitment 2026 | ${SITE_CONFIG.brandName}`,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.brandName,
      type: 'website'
    }
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { post } = await params;
  const { name, jobs } = getJobsByPost(post);

  if (!jobs || jobs.length === 0) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(`/jobs-by-post/${post}`);
  const guide = getPostEditorialGuide(name, jobs.length);

  return (
    <>
      <SiteStructuredData
        pageTitle={`${name} Recruitment & Career Opportunities 2026`}
        pageDescription={`Active government job notifications and preparation roadmap for ${name}.`}
        pagePath={`/jobs-by-post/${post}`}
        faqs={guide.faqs}
        itemList={jobs.map((j) => ({ name: j.title, url: `/jobs/${j.slug}` }))}
      />
      <ArchiveLayout
        title={`${name} Recruitment & Career Opportunities 2026`}
        badge={`Position: ${name}`}
        description={`Review verified Central and State notifications offering ${name} appointments. Compare eligibility rules, pay scales, exam stages, and official registration links.`}
        breadcrumbs={[
          { label: 'Govt Jobs', href: '/govt-jobs' },
          { label: name }
        ]}
        jobs={jobs}
        canonicalUrl={canonicalUrl}
        editorialGuide={guide}
        relatedTaxonomies={[
          { label: 'Bank Jobs', href: '/jobs-by-department/bank' },
          { label: 'Railway Jobs', href: '/jobs-by-department/railway' },
          { label: 'All Open Jobs', href: '/govt-jobs' }
        ]}
      />
    </>
  );
}
