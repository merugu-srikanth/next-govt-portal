import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { FileText } from 'lucide-react';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

const canonical = buildCanonicalUrl('/terms-and-conditions');

export const metadata: Metadata = {
  title: 'Terms & Conditions of Use',
  description:
    'Read the Terms and Conditions governing informational usage, intellectual property, acceptable behavior, and liability limits on Sarkari Job Hub.',
  alternates: { canonical },
  openGraph: {
    title: `Terms & Conditions | ${SITE_CONFIG.brandName}`,
    description: 'Terms of use for students and visitors browsing recruitment guides.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <SiteStructuredData
        pageTitle="Terms & Conditions of Use"
        pageDescription="Terms of service and usage rules for Sarkari Job Hub."
        pagePath="/terms-and-conditions"
      />

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />

        <article className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8 my-4">
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              User Agreement
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Terms &amp; Conditions of Use
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Effective Date: December 2026 • Applies to all visitors using {SITE_CONFIG.brandName}.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">1. Acceptance of Terms</h2>
              <p>
                By accessing or reading content on {SITE_CONFIG.brandName}, you agree to follow these Terms &amp; Conditions along with our{' '}
                <Link href="/privacy-policy" className="text-blue-700 font-semibold hover:underline">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link href="/disclaimer" className="text-blue-700 font-semibold hover:underline">
                  Legal Disclaimer
                </Link>
                . If you disagree with any part of these terms, please discontinue using the portal.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">2. Nature of Service</h2>
              <p>
                {SITE_CONFIG.brandName} operates strictly as an educational career information portal. We do not conduct recruitment examinations, collect official application forms, issue admit cards, or make hiring decisions on behalf of any public or private organization.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">3. Permitted Use &amp; Prohibited Conduct</h2>
              <p>
                Students, parents, and educators may freely read, print, and share links to our recruitment guides for personal, non-commercial study and career planning. You agree NOT to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Scrape, mirror, or automatically republish our original editorial guides or tables on competing websites without prior written permission.</li>
                <li>Attempt unauthorized access to administrative APIs, authentication portals, or server infrastructure.</li>
                <li>Submit spam, automated bot traffic, misleading corrections, or abusive messages through our contact forms.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">4. Accuracy, Corrigenda &amp; Limitation of Liability</h2>
              <p>
                While our editorial team works diligently to verify official PDF notifications, human errors or subsequent commission corrigenda can occasionally occur. {SITE_CONFIG.brandName} shall not be liable for any missed application deadline, rejected application, travel expense, or loss arising from reliance on summarized information without cross-checking the official recruiting portal.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">5. Intellectual Property Rights</h2>
              <p>
                All original explanatory prose, structured guides, preparation roadmaps, UI components, and site design assets belong to {SITE_CONFIG.brandName}. Government agency names and public exam titles remain the property of their respective statutory organizations.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">6. Third-Party Links &amp; Advertising Disclosures</h2>
              <p>
                {SITE_CONFIG.brandName} includes outbound links to official government portals for job applications as well as third-party informational or advertising partners (such as Google AdSense) that help keep our study guides free. We are not responsible for the uptime, content changes, or privacy practices of external websites once you leave our domain. Advertisements displayed on the site are clearly distinct from editorial summaries and do not represent endorsement of any commercial coaching service or third-party product.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">7. Indemnification &amp; Service Availability</h2>
              <p>
                We strive to keep {SITE_CONFIG.brandName} accessible 24/7 with fast response times across desktop and mobile devices. However, we reserve the right to update, reorganize, pause, or archive expired recruitment listings during maintenance or when official examination cycles conclude. By using this portal, you agree to cross-verify critical eligibility and deadline facts on the official government website and not hold {SITE_CONFIG.brandName} or its contributors liable for third-party portal outages or commission policy revisions.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">8. Modifications, Severability &amp; Governing Law</h2>
              <p>
                We may update these Terms &amp; Conditions from time to time as regulations or platform features evolve, and your continued use of the site following updates constitutes acceptance of the revised Terms. If any provision of these Terms is held invalid under applicable law, the remaining provisions shall continue in full force. These Terms are governed by the laws of India. Questions regarding these Terms may be sent to <strong>{SITE_CONFIG.supportEmail}</strong>.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">9. Candidate Responsibility &amp; Official Portal Verification</h2>
              <p>
                Every public recruitment advertisement in India carries legally binding eligibility rules, cutoff dates, medical fitness criteria, and reservation annexures controlled solely by the issuing government commission or public sector employer. By using our study summaries, vacancy breakdowns, and preparation checklists, you acknowledge that you remain responsible for reading the full official notification PDF and confirming every fee, qualification clause, and exam date before submitting any official application.
              </p>
              <p>
                If you discover any outdated schedule, typographical error, or broken external portal link anywhere on {SITE_CONFIG.brandName}, we encourage you to notify our editorial desk promptly via our{' '}
                <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                  Contact &amp; Corrections Form
                </Link>{' '}
                so we can keep the platform accurate for every aspirant.
              </p>
              <p>
                Please also review our{' '}
                <Link href="/editorial-policy" className="font-bold text-blue-700 hover:underline">
                  Editorial &amp; Fact-Check Policy
                </Link>{' '}
                and{' '}
                <Link href="/about" className="font-bold text-blue-700 hover:underline">
                  About Us
                </Link>{' '}
                pages to understand how our researchers review official gazettes, verify pay structures, and maintain clear, student-first guides across Central and State public examinations.
              </p>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
