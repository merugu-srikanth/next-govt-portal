import React from 'react';
import { Metadata } from 'next';
import LoginClient from '@/components/LoginClient';
import { buildCanonicalUrl } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Candidate Job Alerts & Staff Sign-In',
  description: 'Manage candidate job alert subscriptions or sign in to the editorial console.',
  alternates: {
    canonical: buildCanonicalUrl('/login')
  },
  robots: {
    index: false,
    follow: false
  }
};

export default function LoginPage() {
  return <LoginClient />;
}
