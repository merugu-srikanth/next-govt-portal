import React from 'react';
import { Metadata } from 'next';
import ContactClient from '@/components/ContactClient';
import SiteStructuredData from '@/components/SiteStructuredData';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

const canonical = buildCanonicalUrl('/contact');

export const metadata: Metadata = {
  title: 'Contact Us – Report Job Corrections, Broken Links & Editorial Feedback',
  description:
    'Contact the Sarkari Job Hub editorial desk to report outdated recruitment deadlines, broken official PDF links, privacy requests, or portal feedback.',
  alternates: { canonical },
  openGraph: {
    title: `Contact ${SITE_CONFIG.brandName}`,
    description: 'Report notification corrections, broken official links, or portal feedback.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function ContactPage() {
  return (
    <>
      <SiteStructuredData
        pageTitle={`Contact ${SITE_CONFIG.brandName}`}
        pageDescription="Editorial support and corrections desk for Sarkari Job Hub."
        pagePath="/contact"
      />
      <ContactClient />
    </>
  );
}
