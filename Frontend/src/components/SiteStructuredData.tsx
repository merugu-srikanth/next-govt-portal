'use client';

import React from 'react';
import { buildAbsoluteUrl } from '@/lib/api-client';
import { useSiteSettings } from './SiteSettingsProvider';

interface FaqEntry {
  question: string;
  answer: string;
}

interface SiteStructuredDataProps {
  pageTitle?: string;
  pageDescription?: string;
  pagePath?: string;
  faqs?: FaqEntry[];
  includeWebsiteSchema?: boolean;
  itemList?: Array<{ name: string; url: string }>;
}

export default function SiteStructuredData({
  pageTitle,
  pageDescription,
  pagePath = '/',
  faqs,
  includeWebsiteSchema = false,
  itemList
}: SiteStructuredDataProps) {
  const { settings, marketing } = useSiteSettings();
  const profiles = Object.values(marketing.social).filter(Boolean);
  const { branding, seo } = settings;
  const siteUrl = seo.siteUrl || 'https://govtcareeralerts.com';
  const canonicalUrl = buildAbsoluteUrl(siteUrl, pagePath);

  const websiteSchema = includeWebsiteSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: branding.brandName,
        alternateName: [branding.brandName, `${branding.brandName} India`],
        url: siteUrl,
        description: branding.tagline,
        inLanguage: 'en-IN',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl.replace(/\/+$/, '')}/govt-jobs?q={search_term_string}`
          },
          'query-input': 'required name=search_term_string'
        }
      }
    : null;

  const organizationSchema = includeWebsiteSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: branding.brandName,
        url: siteUrl,
        logo: branding.logoUrl || buildAbsoluteUrl(siteUrl, branding.ogImageUrl || '/opengraph-image'),
        description: seo.defaultDescription,
        ...(profiles.length ? { sameAs: profiles } : {}),
        contactPoint: {
          '@type': 'ContactPoint',
          email: branding.editorialEmail,
          contactType: 'editorial support',
          areaServed: 'IN',
          availableLanguage: ['English']
        }
      }
    : null;

  const webPageSchema = pageTitle
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: pageTitle,
        description: pageDescription,
        url: canonicalUrl,
        inLanguage: 'en-IN',
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['[data-aeo-summary]', 'h1']
        }
      }
    : null;

  const faqSchema =
    faqs && faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer
            }
          }))
        }
      : null;

  const itemListSchema =
    itemList && itemList.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: itemList.slice(0, 20).map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.name,
            url: buildAbsoluteUrl(siteUrl, item.url)
          }))
        }
      : null;

  return (
    <>
      {websiteSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      )}
      {organizationSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      )}
      {webPageSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
        />
      )}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {itemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      )}
    </>
  );
}
