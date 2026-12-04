import React from 'react';
import { Metadata } from 'next';
import ContactClient from '@/components/ContactClient';
import SiteStructuredData from '@/components/SiteStructuredData';
import { buildCmsPageMetadata } from '@/lib/cms-page-helper';
import { fetchPublicPageBySlug, fetchPublicSettings } from '@/lib/api-client';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsPageMetadata(
    'contact',
    'Contact Us – Report Job Corrections, Broken Links & Editorial Feedback',
    'Contact our editorial desk to report outdated recruitment deadlines, broken official PDF links, or portal feedback.'
  );
}

export default async function ContactPage() {
  const [settings, cmsPage] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicPageBySlug('contact')
  ]);

  return (
    <>
      <SiteStructuredData
        pageTitle={cmsPage?.seo?.metaTitle || `Contact ${settings.branding.brandName}`}
        pageDescription={cmsPage?.seo?.metaDescription || `Editorial support and corrections desk for ${settings.branding.brandName}.`}
        pagePath="/contact"
        faqs={cmsPage?.faqs}
      />
      <ContactClient />
    </>
  );
}
