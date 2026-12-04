import React from 'react';
import { Metadata } from 'next';
import { fetchPublicPageBySlug } from '@/lib/api-client';
import { buildCmsPageMetadata, buildFallbackCmsPage } from '@/lib/cms-page-helper';
import DynamicCmsPageView from '@/components/DynamicCmsPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsPageMetadata(
    'about',
    'About Us – Mission, Verification Process & Student-First Values',
    'Learn how our portal helps Indian students discover verified Central and State government job notifications.'
  );
}

export default async function AboutPage() {
  const page =
    (await fetchPublicPageBySlug('about')) ||
    buildFallbackCmsPage(
      'about',
      'About Us',
      'About Our Portal',
      'Making Government Career Information Honest, Readable & Student-First',
      'An independent educational career guide built for Indian aspirants.'
    );

  return <DynamicCmsPageView page={page} breadcrumbLabel="About Us" />;
}
