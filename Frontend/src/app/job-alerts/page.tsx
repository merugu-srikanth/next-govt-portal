import React from 'react';
import { Metadata } from 'next';
import JobAlertsClient from '@/components/JobAlertsClient';
import { buildCanonicalUrl } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Free Govt Job Alerts on WhatsApp & Email',
  description:
    'Activate free verified government job alerts. Choose your qualification, state and departments and get only matching jobs on WhatsApp and email. No spam.',
  alternates: {
    canonical: buildCanonicalUrl('/job-alerts')
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function JobAlertsPage() {
  return <JobAlertsClient />;
}
