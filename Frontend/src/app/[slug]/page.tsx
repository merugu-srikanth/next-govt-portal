import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { fetchPublicPageBySlug } from '@/lib/api-client';
import { buildCmsPageMetadata } from '@/lib/cms-page-helper';
import DynamicCmsPageView from '@/components/DynamicCmsPageView';

export const dynamic = 'force-dynamic';

interface DynamicPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: DynamicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await fetchPublicPageBySlug(slug);
  if (!page) return { title: 'Page Not Found' };
  return buildCmsPageMetadata(
    slug,
    page.seo?.metaTitle || page.title,
    page.seo?.metaDescription || page.subtitle || page.mainHeading
  );
}

export default async function CustomCmsPage({ params }: DynamicPageProps) {
  const { slug } = await params;
  const page = await fetchPublicPageBySlug(slug);
  if (!page) {
    notFound();
  }

  return <DynamicCmsPageView page={page} />;
}
