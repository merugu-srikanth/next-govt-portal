import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { Lock } from 'lucide-react';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

const canonical = buildCanonicalUrl('/privacy-policy');

export const metadata: Metadata = {
  title: 'Privacy Policy & Cookie Disclosures',
  description:
    'Read Sarkari Job Hub privacy practices, Google AdSense cookie disclosures, analytics transparency, and data rights under India’s DPDP Act, 2023.',
  alternates: { canonical },
  openGraph: {
    title: `Privacy Policy | ${SITE_CONFIG.brandName}`,
    description: 'Privacy commitments, advertising cookie disclosures, and user data rights.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <SiteStructuredData
        pageTitle="Privacy Policy & Cookie Disclosure"
        pageDescription="Privacy, cookies, Google AdSense data disclosures, and user rights."
        pagePath="/privacy-policy"
      />

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

        <article className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8 my-4">
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              Privacy &amp; Compliance
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Privacy Policy &amp; Cookie Disclosure
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Effective Date: December 2026 • Aligned with India’s Digital Personal Data Protection (DPDP) Act, 2023 and Publisher Advertising Standards.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">1. Our Privacy-First Approach</h2>
              <p>
                {SITE_CONFIG.brandName} respects your privacy. You can browse every job listing, state directory, syllabus overview, and official link on this website freely without creating a user account or submitting sensitive government identity numbers such as Aadhaar, PAN, passport numbers, or bank details.
              </p>
              <p>
                We never ask candidates to upload mark sheets, caste certificates, or application fees to our platform. All official job registrations occur exclusively on external authorized government or public sector websites.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">2. Information We May Collect Voluntarily or Automatically</h2>
              <ul className="list-disc pl-5 space-y-2 text-slate-700">
                <li>
                  <strong>Contact &amp; Correction Submissions:</strong> When you send feedback or report an error on our{' '}
                  <Link href="/contact" className="text-blue-700 font-semibold hover:underline">
                    Contact Page
                  </Link>
                  , we collect your name, email address, topic, and message purely to respond to your inquiry and fix listing issues.
                </li>
                <li>
                  <strong>Optional Job Alert Subscriptions:</strong> If you subscribe to email alerts, we store your email address and optional state/qualification preferences solely to send relevant recruitment updates. You can request removal at any time.
                </li>
                <li>
                  <strong>Technical Log Information:</strong> Like most standard web servers, hosting logs may temporarily record browser type, device viewport, referring URL, approximate region, and request timestamps to maintain uptime, block spam, and diagnose errors.
                </li>
                <li>
                  <strong>Local Browser Storage:</strong> UI preferences (such as view toggles) remain locally inside your own browser and are not sold or shared with third-party data brokers.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">3. Google AdSense, Cookies &amp; Third-Party Advertising</h2>
              <p>
                To keep all career guides and recruitment trackers completely free for Indian aspirants, {SITE_CONFIG.brandName} may display advertisements served by third-party advertising networks, including Google AdSense (Google LLC).
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-700">
                <li>
                  Third-party vendors, including Google, use cookies (such as the DoubleClick/Google advertising cookies) to serve ads based on a visitor’s prior visits to this website or other websites across the Internet.
                </li>
                <li>
                  Google’s use of advertising cookies enables it and its partners to display relevant ads and prevent repetitive ad fatigue.
                </li>
                <li>
                  You can manage or opt out of personalized advertising anytime by visiting{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 font-semibold hover:underline"
                  >
                    Google Ads Settings
                  </a>{' '}
                  or by adjusting cookie permissions in your web browser.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">4. Web Analytics &amp; Performance Monitoring</h2>
              <p>
                We may use privacy-conscious aggregate analytics tools to measure page load speed, mobile responsiveness, search behavior, and which exam guides help students most. Aggregate metrics are used strictly to improve site reliability and content quality.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">5. External Government Links</h2>
              <p>
                Our articles link to official portals operated by Central Ministries, UPSC, SSC, RRB, IBPS, and State PSCs. Once you leave {SITE_CONFIG.brandName} via an external hyperlink, that destination portal’s own privacy policy and terms govern your session.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">6. Children’s Privacy</h2>
              <p>
                Our portal is designed for high-school graduates, college students, and job seekers eligible for public employment examinations. We do not knowingly collect personal information from children under 13 years of age.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">7. Data Retention, Security &amp; Policy Updates</h2>
              <p>
                We retain contact inquiries and optional email alert preferences only for as long as needed to fulfill your request, resolve editorial corrections, or deliver requested notifications. Standard access safeguards are applied to protect administrative endpoints from unauthorized access.
              </p>
              <p>
                We may revise this Privacy &amp; Cookie Policy periodically to reflect updated Indian data protection rules, publisher compliance standards, or new portal features. Whenever material changes occur, the Effective Date at the top of this page will be updated accordingly.
              </p>
              <p>
                We encourage visitors to review this Privacy Policy occasionally, especially before submitting optional feedback or subscribing to email alerts. Keeping our data practices minimal, readable, and free of hidden tracking helps ensure you can research government careers peacefully and safely.
              </p>
              <p>
                If you have questions about how cookies operate in your mobile or desktop browser, how third-party advertising partners handle non-personally identifiable browsing signals, or how to request complete removal of an inquiry or job alert subscription from our records, please reach out directly via email or our{' '}
                <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                  Contact Form
                </Link>{' '}
                and our team will assist promptly.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">8. Your Rights &amp; Grievance Contact</h2>
              <p>
                Under India’s Digital Personal Data Protection Act (2023), you have the right to request access, correction, or deletion of any contact or subscription email details you have shared with us, or withdraw consent for optional alerts at any time. Contact our Privacy &amp; Grievance Desk at:
              </p>
              <p className="font-bold text-slate-900">
                Email: {SITE_CONFIG.privacyEmail}
              </p>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
