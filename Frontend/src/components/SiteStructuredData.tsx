import React from 'react';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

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
  const canonicalUrl = buildCanonicalUrl(pagePath);

  const websiteSchema = includeWebsiteSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_CONFIG.brandName,
        alternateName: ['Sarkari Job Hub Portal', 'Sarkari Job Hub India'],
        url: SITE_CONFIG.siteUrl,
        description: SITE_CONFIG.tagline,
        inLanguage: 'en-IN',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_CONFIG.siteUrl}/govt-jobs?q={search_term_string}`
          },
          'query-input': 'required name=search_term_string'
        }
      }
    : null;

  const organizationSchema = includeWebsiteSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        url: SITE_CONFIG.siteUrl,
        logo: `${SITE_CONFIG.siteUrl}/opengraph-image`,
        description:
          'Independent Indian government recruitment and exam career guidance platform helping aspirants understand official UPSC, SSC, Railway, Banking, and State PSC notifications.',
        contactPoint: {
          '@type': 'ContactPoint',
          email: SITE_CONFIG.editorialEmail,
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
          itemListElement: itemList.slice(0, 20).map((entry, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: entry.name,
            url: entry.url.startsWith('http') ? entry.url : buildCanonicalUrl(entry.url)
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
