import React from 'react';
import { Metadata } from 'next';
import { fetchPublicPageBySlug } from '@/lib/api-client';
import { buildCmsPageMetadata, buildFallbackCmsPage } from '@/lib/cms-page-helper';
import DynamicCmsPageView from '@/components/DynamicCmsPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsPageMetadata(
    'disclaimer',
    'Legal Disclaimer & Non-Affiliation Declaration',
    'Read the independent non-government affiliation disclosure, accuracy policy, and safe-application guidelines.'
  );
}

export default async function DisclaimerPage() {
  const page =
    (await fetchPublicPageBySlug('disclaimer')) ||
    buildFallbackCmsPage(
      'disclaimer',
      'Disclaimer',
      'Statutory Information Notice',
      'Legal Disclaimer & Non-Affiliation Declaration',
      'Published in good faith for educational transparency and publisher compliance.'
    );

  return <DynamicCmsPageView page={page} breadcrumbLabel="Disclaimer" />;
}
