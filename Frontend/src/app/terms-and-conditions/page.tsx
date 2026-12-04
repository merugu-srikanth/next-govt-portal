import React from 'react';
import { Metadata } from 'next';
import { fetchPublicPageBySlug } from '@/lib/api-client';
import { buildCmsPageMetadata, buildFallbackCmsPage } from '@/lib/cms-page-helper';
import DynamicCmsPageView from '@/components/DynamicCmsPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsPageMetadata(
    'terms-and-conditions',
    'Terms & Conditions of Use',
    'Read the Terms and Conditions governing informational usage, intellectual property, and acceptable behavior.'
  );
}

export default async function TermsPage() {
  const page =
    (await fetchPublicPageBySlug('terms-and-conditions')) ||
    buildFallbackCmsPage(
      'terms-and-conditions',
      'Terms & Conditions',
      'User Agreement',
      'Terms & Conditions of Use',
      'Applies to all visitors browsing recruitment guides and career resources.'
    );

  return <DynamicCmsPageView page={page} breadcrumbLabel="Terms & Conditions" />;
}
