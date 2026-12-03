import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { ShieldAlert, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

const canonical = buildCanonicalUrl('/disclaimer');

export const metadata: Metadata = {
  title: 'Legal Disclaimer & Non-Affiliation Declaration',
  description:
    'Read the independent non-government affiliation disclosure, accuracy policy, and safe-application guidelines for Sarkari Job Hub.',
  alternates: { canonical },
  openGraph: {
    title: `Disclaimer | ${SITE_CONFIG.brandName}`,
    description: 'Statutory non-affiliation disclosure and candidate verification guidelines.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <SiteStructuredData
        pageTitle="Legal Disclaimer & Non-Affiliation Declaration"
        pageDescription="Non-government affiliation notice and user verification guidelines for Sarkari Job Hub."
        pagePath="/disclaimer"
      />

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'Disclaimer' }]} />

        <article className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8 my-4">
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Statutory Information Notice
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Legal Disclaimer &amp; Non-Affiliation Declaration
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Last reviewed: December 2026 • Published in good faith for educational transparency and publisher compliance.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <div className="p-5 rounded-2xl bg-rose-50/80 border border-rose-200 text-rose-950 space-y-2">
              <h2 className="font-bold text-rose-900 text-base flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
                <span>1. Strict Non-Government Affiliation Declaration</span>
              </h2>
              <p>
                <strong>
                  {SITE_CONFIG.brandName} is an independently owned and operated career information platform. We are NOT affiliated, associated, authorized, endorsed by, or officially connected in any manner with the Government of India, any State Government, Union Public Service Commission (UPSC), Staff Selection Commission (SSC), Railway Recruitment Boards (RRB), Institute of Banking Personnel Selection (IBPS), National Testing Agency (NTA), or any State Public Service Commission or Ministry.
                </strong>
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">2. Purpose of Published Information</h2>
              <p>
                All recruitment summaries, eligibility charts, exam preparation guides, salary tables, and timelines published on {SITE_CONFIG.brandName} are compiled strictly for general educational and informational convenience. Our editors summarize publicly released official recruitment advertisements and employment news releases to help students understand requirements quickly before visiting the primary authority’s portal.
              </p>
              <p>
                Nothing on this website constitutes legal advice, official recruitment counseling, or a guarantee of appointment, exam admission, or fee waiver. Recruiting boards frequently issue corrigenda modifying dates, post counts, exam cities, or eligibility criteria after initial publication.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">3. Candidate Cross-Verification Responsibility</h2>
              <p>
                Every aspirant and visitor is strongly advised to download and carefully verify the complete official notification PDF directly from the recruiting agency’s authorized website (`.gov.in`, `.nic.in`, or official PSU/bank domain) before submitting personal data, uploading documents, or making any fee payment.
              </p>
              <ul className="space-y-2 pl-1 pt-1">
                {[
                  'Verify the exact age calculation cutoff date and category relaxation annexures in the official gazette.',
                  'Check equivalent qualification clauses and final-year result eligibility directly on the authority portal.',
                  'Confirm application closing times (including time-zone cutoff like 5:00 PM vs 11:59 PM) on the official server.'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">4. Zero Fees &amp; Anti-Fraud Warning</h2>
              <p>
                {SITE_CONFIG.brandName} never charges fees, deposits, subscriptions, or commissions to read recruitment updates, download study guides, or access official portal links. We never collect examination fees on behalf of any board, nor do we sell application forms or promise backdoor job placements.
              </p>
              <p>
                If anyone contacts you claiming to represent {SITE_CONFIG.brandName} or any government agency and asks for money, OTPs, or bank credentials in exchange for a job or admit card, treat it immediately as fraud and report it via our{' '}
                <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                  Contact Page
                </Link>
                .
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">5. External Hyperlinks &amp; Third-Party Websites</h2>
              <p>
                Every job guide includes outbound links to official government portals and PDF documents for candidate convenience. While we verify destination URLs when publishing, we do not control external government servers, uptime, downtime during peak deadlines, or subsequent changes made on third-party sites.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">6. Trademarks &amp; Fair Informational Reference</h2>
              <p>
                Names of commissions, exams, ministries, and public organizations (such as UPSC, SSC, RRB, IBPS, SBI, TSPSC, APPSC, UPPSC, MPSC) are used purely descriptively to identify public examination authorities for candidate clarity. All official trademarks and logos belong exclusively to their respective owners.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">7. Reporting Errors or Outdated Notices</h2>
              <p>
                If you notice an outdated closing date, changed exam schedule, or broken PDF link anywhere on the portal, please notify our editorial desk at <strong>{SITE_CONFIG.editorialEmail}</strong> or through our{' '}
                <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                  Corrections Form
                </Link>
                . Verified corrections are typically processed within 24 business hours.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">8. How to Recognize Authentic Government Websites in India</h2>
              <p>
                To protect students from phishing portals and fake recruitment rackets, always inspect the domain suffix in your browser’s address bar before registering for any public examination. Official Central and State Government departments in India publish notices on verified `.gov.in`, `.nic.in`, `.ac.in`, or official statutory bank/PSU portals (for example, `upsc.gov.in`, `ssc.gov.in`, `rrbapply.gov.in`, `ibps.in`, `sbi.co.in`, or recognized State PSC domains).
              </p>
              <p>
                Never trust unsolicited SMS messages, personal WhatsApp links, or social media accounts demanding registration deposits into personal UPI IDs or private bank accounts. Every genuine link published on {SITE_CONFIG.brandName} is presented transparently so you can verify the destination address with full confidence.
              </p>
              <p>
                In addition, always download and archive a clean copy of the official recruitment advertisement PDF and your final submitted application confirmation receipt on the day you apply. Having the primary PDF saved locally protects you if a department modifies its website layout or archives older notices after the application window closes.
              </p>
              <p>
                By continuing to browse {SITE_CONFIG.brandName}, you acknowledge that our articles, tables, and exam preparation guides serve purely as educational study aids and career navigation tools, and that official government websites remain the sole authoritative source for all recruitment decisions, merit lists, admit cards, and appointment letters.
              </p>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
