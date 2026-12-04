'use client';

import React from 'react';
import { JobNotification } from '@/types/job';
import { parseSalaryRange, toIsoDate } from '@/lib/site-config';
import { useSiteSettings } from './SiteSettingsProvider';

interface StructuredDataProps {
  job: JobNotification;
  canonicalUrl: string;
  faqs?: Array<{ question: string; answer: string }>;
}

export default function StructuredData({ job, canonicalUrl, faqs }: StructuredDataProps) {
  const { settings } = useSiteSettings();
  const datePostedIso = toIsoDate(job.notificationDate) || '2026-01-01';
  const validThroughIso = toIsoDate(job.lastDateToApply);
  const salaryRange = parseSalaryRange(job.salary || '', job.salaryNum);

  // Search engines must not see closed recruitments as open job postings
  const isOpen = job.status !== 'Closed';
  const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

  const jobPostingSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    identifier: {
      '@type': 'PropertyValue',
      name: job.orgAbbreviation || job.organization,
      value: job.id
    },
    title: job.title,
    description: job.descriptionHtml || job.overview || job.title,
    datePosted: `${datePostedIso}T09:00:00+05:30`,
    ...(validThroughIso ? { validThrough: `${validThroughIso}T23:59:59+05:30` } : {}),
    employmentType: job.isWalkIn ? 'CONTRACTOR' : 'FULL_TIME',
    directApply: false,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.organization,
      sameAs: job.officialApplyUrl
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.state.includes('All India') ? 'New Delhi' : job.state[0],
        addressRegion: job.state.join(', '),
        addressCountry: 'IN'
      }
    },
    applicantLocationRequirements: {
      '@type': 'Country',
      name: 'India'
    },
    ...(job.qualifications?.length
      ? { educationRequirements: { '@type': 'EducationalOccupationalCredential', credentialCategory: job.qualifications.join(', ') } }
      : {}),
    ...(job.eligibilityCriteria?.education ? { qualifications: job.eligibilityCriteria.education } : {}),
    ...(job.totalVacancies ? { totalJobOpenings: job.totalVacancies } : {}),
    url: canonicalUrl
  };

  if (salaryRange) {
    jobPostingSchema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'INR',
      value: {
        '@type': 'QuantitativeValue',
        minValue: salaryRange.min,
        ...(salaryRange.max ? { maxValue: salaryRange.max } : {}),
        unitText: 'MONTH'
      }
    };
  }

  const allFaqs = faqs && faqs.length > 0 ? faqs : job.faqs;
  const faqSchema =
    allFaqs && allFaqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: allFaqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer
            }
          }))
        }
      : null;

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: job.title,
    url: canonicalUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: settings.branding.brandName,
      url: settings.seo.siteUrl
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['[data-aeo-summary]', 'h1']
    }
  };

  return (
    <>
      {isOpen && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(jobPostingSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(webPageSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(faqSchema) }}
        />
      )}
    </>
  );
}
