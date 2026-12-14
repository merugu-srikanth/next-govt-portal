'use client';

import React from 'react';
import { JobNotification } from '@/types/job';
import { parseSalaryRange, toIsoDate } from '@/lib/site-config';
import { realDistrict } from '@/lib/pincode';
import { useSiteSettings } from './SiteSettingsProvider';

/**
 * Google accepts only these credentialCategory values. Each qualification is mapped to one of them;
 * qualifications that match none are left to the plain-text "qualifications" field.
 */
const CREDENTIAL_RULES: Array<[RegExp, string]> = [
  [/\b(ph\.?\s?d|post\s?-?graduat|master|m\.?\s?tech|m\.?\s?e\b|m\.?\s?sc|m\.?\s?a\b|m\.?\s?com|mba|mca|m\.?\s?pharm|m\.?\s?ed|md\b|ms\b|llm|pg\b|m\.?\s?phil)/i, 'postgraduate degree'],
  [/\b(graduat|bachelor|degree|b\.?\s?tech|b\.?\s?e\b|b\.?\s?sc|b\.?\s?a\b|b\.?\s?com|bca|bba|mbbs|bds|b\.?\s?pharm|b\.?\s?ed|llb|bams|bhms|b\.?\s?arch|nursing)/i, 'bachelor degree'],
  [/\b(diploma|polytechnic)/i, 'associate degree'],
  [/\b(iti|certificate|ncvt|scvt|apprentice)/i, 'professional certificate'],
  [/\b(10th|12th|matric|ssc|hsc|ssl?c|intermediate|higher secondary|secondary|class\s?(8|10|12)|8th|puc)/i, 'high school']
];

function credentialCategories(qualifications: string[]): string[] {
  const found = new Set<string>();
  for (const q of qualifications) {
    const hit = CREDENTIAL_RULES.find(([rx]) => rx.test(q));
    if (hit) found.add(hit[1]);
  }
  return [...found];
}

interface StructuredDataProps {
  job: JobNotification;
  canonicalUrl: string;
  faqs?: Array<{ question: string; answer: string }>;
  /** PIN of the district head post office, used when the notice gives no PIN. */
  districtPin?: string | null;
  /** City the PIN belongs to when the notice names no district (state capital). */
  fallbackLocality?: string;
}

export default function StructuredData({ job, canonicalUrl, faqs, districtPin, fallbackLocality }: StructuredDataProps) {
  const { settings } = useSiteSettings();
  const datePostedIso = toIsoDate(job.notificationDate) || '2026-01-01';
  const validThroughIso = toIsoDate(job.lastDateToApply);
  const salaryRange = parseSalaryRange(job.salary || '', job.salaryNum);

  // Search engines must not see closed recruitments as open job postings
  const isOpen = job.status !== 'Closed';
  const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
  const credentials = credentialCategories(job.qualifications ?? []);
  // Street address and PIN only when the notice gives them (never made up)
  const place = (job.jobLocation || '').trim();
  const pin = districtPin || place.match(/\b[1-9]\d{2}\s?\d{3}\b/)?.[0]?.replace(/\s/, '') || undefined;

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
        ...(place && !/^(all india|anywhere in india|india)$/i.test(place) ? { streetAddress: place } : {}),
        addressLocality: fallbackLocality || realDistrict(job.district) || (job.state.includes('All India') ? 'New Delhi' : job.state[0]),
        ...(pin ? { postalCode: pin } : {}),
        addressRegion: job.state.join(', '),
        addressCountry: 'IN'
      }
    },
    applicantLocationRequirements: {
      '@type': 'Country',
      name: 'India'
    },
    ...(credentials.length
      ? {
          educationRequirements: credentials.map((c) => ({ '@type': 'EducationalOccupationalCredential', credentialCategory: c }))
        }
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
        // Google's validator wants both ends; a single amount is sent as min = max
        minValue: salaryRange.min,
        maxValue: salaryRange.max && salaryRange.max > salaryRange.min ? salaryRange.max : salaryRange.min,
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
