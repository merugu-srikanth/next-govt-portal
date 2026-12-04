import React from 'react';
import { Metadata } from 'next';
import { fetchPublicPageBySlug } from '@/lib/api-client';
import { buildCmsPageMetadata, buildFallbackCmsPage } from '@/lib/cms-page-helper';
import DynamicCmsPageView from '@/components/DynamicCmsPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsPageMetadata(
    'privacy-policy',
    'Privacy Policy & Cookie Disclosures',
    'Read our privacy practices, advertising cookie disclosures, and user data rights under DPDP Act, 2023.'
  );
}

export default async function PrivacyPolicyPage() {
  const page =
    (await fetchPublicPageBySlug('privacy-policy')) ||
    buildFallbackCmsPage(
      'privacy-policy',
      'Privacy Policy',
      'Privacy & Compliance',
      'Privacy Policy & Cookie Disclosure',
      'Aligned with India’s Digital Personal Data Protection (DPDP) Act, 2023.'
    );

  return <DynamicCmsPageView page={page} breadcrumbLabel="Privacy Policy" />;
}
