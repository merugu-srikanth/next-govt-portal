import React from 'react';
import { Metadata } from 'next';
import { fetchPublicPageBySlug } from '@/lib/api-client';
import { buildCmsPageMetadata, buildFallbackCmsPage } from '@/lib/cms-page-helper';
import DynamicCmsPageView from '@/components/DynamicCmsPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsPageMetadata(
    'editorial-policy',
    'Editorial & Fact-Checking Policy',
    'See how we verify official government notifications, avoid fake job rumors, and process corrections.'
  );
}

export default async function EditorialPolicyPage() {
  const page =
    (await fetchPublicPageBySlug('editorial-policy')) ||
    buildFallbackCmsPage(
      'editorial-policy',
      'Editorial Policy',
      'Editorial Standards & E-E-A-T',
      'Editorial, Fact-Checking & Corrections Policy',
      'How we ensure every career guide is human-verified and rumor-free.'
    );

  return <DynamicCmsPageView page={page} breadcrumbLabel="Editorial Policy" />;
}
