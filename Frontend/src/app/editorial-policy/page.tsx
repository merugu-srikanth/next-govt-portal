import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { BookOpenCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

const canonical = buildCanonicalUrl('/editorial-policy');

export const metadata: Metadata = {
  title: 'Editorial & Fact-Checking Policy',
  description:
    'See how Sarkari Job Hub verifies official government notifications, avoids fake job rumors, formats eligibility tables, and processes student corrections.',
  alternates: { canonical },
  openGraph: {
    title: `Editorial & Fact-Checking Policy | ${SITE_CONFIG.brandName}`,
    description: 'Our 4-step source verification and corrections process for every recruitment guide.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function EditorialPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <SiteStructuredData
        pageTitle="Editorial & Fact-Checking Policy"
        pageDescription="Source verification standards and corrections workflow at Sarkari Job Hub."
        pagePath="/editorial-policy"
      />

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'Editorial Policy' }]} />

        <article className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8 my-4">
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4" />
              Editorial Standards &amp; E-E-A-T
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Editorial, Fact-Checking &amp; Corrections Policy
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Last reviewed: December 2026 • How we ensure every career guide is human-verified and rumor-free.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">1. Primary Source Rule (No Rumors or Viral Clickbait)</h2>
              <p>
                Government recruitment news frequently circulates on social media weeks before an actual advertisement exists. At {SITE_CONFIG.brandName}, we do not publish speculative vacancy claims from unverified forwarding chains. Every live recruitment entry is grounded in primary documents issued by:
              </p>
              <ul className="space-y-1.5 pl-1">
                {[
                  'Official Central Recruitment Portals (upsc.gov.in, ssc.gov.in, rrbapply.gov.in, ibps.in, sbi.co.in).',
                  'Official State Public Service Commissions & Police Boards (TSPSC, APPSC, UPPSC, MPSC, BPSC, KPSC, TNPSC, etc.).',
                  'Official Employment News / Rozgar Samachar notices and authorized PSU career portals.'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">2. Four-Step Human Verification Workflow</h2>
              <p>
                Before any recruitment guide goes live, our editors complete four verification checks:
              </p>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  <strong>Source Authentication:</strong> Confirm the notification PDF resides on an authentic `.gov.in`, `.nic.in`, or recognized PSU/bank domain.
                </li>
                <li>
                  <strong>Eligibility &amp; Cutoff Audit:</strong> Cross-check minimum qualification, percentage requirements, age calculation date, and category relaxations directly against the PDF tables.
                </li>
                <li>
                  <strong>Compensation Accuracy:</strong> Clearly distinguish between full-time regular Pay Matrix levels (with DA/HRA) and consolidated stipend / contractual apprenticeships.
                </li>
                <li>
                  <strong>Unshortened Link Check:</strong> Provide direct official Apply Online and PDF links without deceptive ad-shorteners or misleading &ldquo;Download&rdquo; buttons.
                </li>
              </ol>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-600" />
                <span>3. Updates, Status Changes &amp; Transparent Corrections</span>
              </h2>
              <p>
                Recruitment timelines change often—deadlines get extended, vacancies get revised, and exams get rescheduled. Whenever a commission publishes a corrigendum, we update the notification status, Important Dates table, and &ldquo;Last Reviewed&rdquo; timestamp promptly. Once a closing date passes, notifications are marked <strong>Closed</strong> so aspirants never waste time clicking expired application portals.
              </p>
              <p>
                Spotted an error or broken PDF link? Report it directly via our{' '}
                <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                  Contact &amp; Corrections Desk
                </Link>{' '}
                or email <strong>{SITE_CONFIG.editorialEmail}</strong>. We review every student-reported correction within 24 business hours.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">4. Editorial Independence &amp; Advertising Separation</h2>
              <p>
                Educational summaries and job rankings on {SITE_CONFIG.brandName} are never sold or influenced by advertisers. Any advertising units displayed on the site are clearly separated from editorial tables and official application links so students never mistake an ad for a government button. We never publish sponsored fake job alerts or paid placement promises.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">5. How We Structure Exam Guides for Student Clarity</h2>
              <p>
                Raw government advertisements often stretch past fifty pages and mix legal clauses with regional center codes. Our editors follow a consistent student-friendly structure across every post: a plain-English Quick Summary explaining who can apply and what the role offers, a crisp Important Dates timeline, post-wise vacancy and pay-scale tables, age relaxation and fee rules, a realistic preparation strategy tailored to the exam stages, and a Document Readiness Checklist so candidates prepare certificates early.
              </p>
              <p>
                Whenever a notification involves contractual tenure, apprenticeship training, or walk-in interviews rather than permanent civil service, we explicitly state that distinction in both the compensation section and the FAQ answers so aspirants always make informed career choices.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">6. Accountability &amp; Reader Feedback Loop</h2>
              <p>
                Accurate information is a shared effort with our aspirant community. Every job detail page and policy guide displays our review attribution and links cleanly to our{' '}
                <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                  Corrections &amp; Contact Form
                </Link>
                ,{' '}
                <Link href="/disclaimer" className="font-bold text-blue-700 hover:underline">
                  Non-Affiliation Disclaimer
                </Link>
                , and{' '}
                <Link href="/about" className="font-bold text-blue-700 hover:underline">
                  About Us
                </Link>{' '}
                standards.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-slate-900 text-lg">7. Original Writing, Helpful Context &amp; Zero Copy-Paste Spam</h2>
              <p>
                Students do not benefit from websites that merely scrape and repost identical two-line press snippets across dozens of pages. Our editorial guidelines require every career guide—whether covering an All-India UPSC/SSC recruitment, a State PSC hub, or a qualification pathway—to provide genuinely helpful, original human explanations tailored to the candidate’s stage of preparation. That includes highlighting subtle traps such as OBC-NCL financial-year certificate cutoffs, local language proficiency tests, physical measurement rules, and realistic pay-level comparisons.
              </p>
              <p>
                We continuously audit older listings and category pages to retire stale claims, consolidate overlapping guides, and maintain high readability across desktop and mobile screens.
              </p>
              <p>
                Our commitment to original, trustworthy career journalism means we prioritize plain-English clarity over keyword stuffing, accurate statutory references over speculation, and genuine utility for Indian aspirants preparing for competitive public exams across every qualification tier—from Class 10th and ITI trades up to specialized engineering, medical, and civil service tracks. Whenever public recruitment boards publish updated schedules, revised syllabus structures, or fresh vacancy addenda, our editorial review checklist ensures every affected guide on {SITE_CONFIG.brandName} reflects the latest official position cleanly.
              </p>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
