import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { ShieldCheck, Target, Users, CheckCircle2, BookOpen, Compass } from 'lucide-react';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/site-config';

const canonical = buildCanonicalUrl('/about');

export const metadata: Metadata = {
  title: 'About Us – Mission, Verification Process & Student-First Values',
  description:
    'Learn how Sarkari Job Hub helps Indian students discover verified Central and State government job notifications, understand complex gazettes, and prepare effectively.',
  alternates: { canonical },
  openGraph: {
    title: `About ${SITE_CONFIG.brandName}`,
    description:
      'Discover our mission to make government career information clear, honest, and accessible for aspirants across India.',
    url: canonical,
    siteName: SITE_CONFIG.brandName,
    type: 'website'
  }
};

export default function AboutPage() {
  const faqs = [
    {
      question: 'Who runs Sarkari Job Hub?',
      answer:
        'Sarkari Job Hub is operated by an independent team of career researchers, editors, and developers dedicated to organizing public sector recruitment information clearly for students across India.'
    },
    {
      question: 'Is this portal affiliated with any Indian government body?',
      answer:
        'No. We are a strictly independent educational platform with zero official affiliation to the Government of India, State Governments, UPSC, SSC, RRB, IBPS, or any State PSC.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <SiteStructuredData
        pageTitle={`About ${SITE_CONFIG.brandName}`}
        pageDescription="Mission, editorial standards, and independent status of Sarkari Job Hub."
        pagePath="/about"
        faqs={faqs}
      />

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        <article className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8 my-4">
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
              About {SITE_CONFIG.brandName}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Making Government Career Information Honest, Readable &amp; Student-First
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {SITE_CONFIG.brandName} is an independent educational career guide built to solve a daily frustration shared by millions of Indian students: trying to decode lengthy, fragmented recruitment PDFs while avoiding misleading clickbait and broken mirror websites.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-900 text-base">Source-Checked Notices</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every vacancy tally, deadline, qualification rule, and exam fee is cross-checked against official commission notifications before publishing.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-900 text-base">Zero Clutter Design</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fast filters by qualification, department, and state—without deceptive download buttons or confusing redirect traps.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-900 text-base">All-India Coverage</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Structured directories covering Central ministries, Banking, Railways, Defence, PSUs, and all 28 States &amp; 8 Union Territories.
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-bold text-slate-900">Why We Built This Platform</h2>
            <p>
              Preparing for competitive public examinations in India demands sustained focus—often spanning six months to two years of dedicated study. Yet students routinely lose precious hours hunting across dozens of regional employment bulletins just to verify whether a notification is still open, what the exact upper age relaxation is for OBC-NCL or EWS candidates, or which official domain actually hosts the registration portal.
            </p>
            <p>
              Worse still, many third-party job aggregators bury a two-line vacancy summary underneath confusing pop-ups, broken links, or outdated 2022–2023 dates masquerading as fresh openings. We wanted a cleaner alternative: a fast, transparent, human-edited guide that respects an aspirant’s time and intelligence.
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span>How Our Human Editorial Desk Reviews Each Recruitment</span>
            </h2>
            <p>
              Before any notification appears on {SITE_CONFIG.brandName}, our editorial team retrieves the primary recruitment gazette or press notice published by the recruiting body (such as UPSC, SSC, RRB, IBPS, SBI, DRDO, ISRO, or State PSCs). We break dense PDF clauses into scannable, practical guidance:
            </p>
            <ul className="space-y-2 pl-1">
              {[
                'Exact age cutoff reference dates and statutory category relaxations (SC, ST, OBC, EWS, PwBD, Ex-Servicemen).',
                'Post-wise vacancy splits, qualifying degree/diploma nuances, and pay scale structures.',
                'Stage-by-stage selection pipelines—written CBTs, physical measurements (PET/PMT), skill tests, or walk-in document verification.',
                'Practical preparation strategies, document checklists, and common application mistakes to avoid.',
                'Direct, unshortened hyperlinks straight to the official recruitment portal and notification PDF.'
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p>
              You can read our full verification and corrections framework anytime on our{' '}
              <Link href="/editorial-policy" className="font-bold text-blue-700 hover:underline">
                Editorial &amp; Fact-Check Policy
              </Link>{' '}
              page.
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-600" />
              <span>Who We Serve Across India</span>
            </h2>
            <p>
              Whether you are a Class 10 or Class 12 student exploring foundational roles in India Post GDS, Police Constable, or SSC MTS; an ITI or Polytechnic Diploma graduate aiming for Railway ALP and PSU apprenticeships; or a University Graduate preparing for Civil Services, SSC CGL, Banking PO, or State Group-II cadres, our filters help you find relevant opportunities in seconds.
            </p>
            <p>
              Notice an extended deadline, updated exam calendar, or broken PDF link? Reach out immediately via our{' '}
              <Link href="/contact" className="font-bold text-blue-700 hover:underline">
                Contact &amp; Corrections Desk
              </Link>{' '}
              and our editors will review and update the listing promptly.
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-bold text-slate-900">Our Core Editorial Principles &amp; Promise to Aspirants</h2>
            <p>
              Trust is everything in public exam guidance. A single wrong cutoff date or misleading headline can cost an aspirant an entire year of effort. That is why every guide published on {SITE_CONFIG.brandName} follows four strict commitments: clarity over hype, primary official PDF citations over viral rumors, clean separation between editorial summaries and advertisements, and instant correction visibility whenever a recruiting authority releases a corrigendum.
            </p>
            <p>
              We also believe students deserve realistic preparation context alongside raw vacancy numbers. On every recruitment page, you will find practical breakdowns of common application mistakes, document verification checklists, pay-scale differences between regular appointments and contractual apprenticeships, and state-specific domicile rules across all 28 States and 8 Union Territories. Our goal is to be the calm, reliable reference desk you bookmark throughout your entire exam journey.
            </p>
            <p>
              Looking ahead, our roadmap focuses on keeping every state PSC calendar, railway recruitment schedule, banking notification, and qualification guide up to date as new official advertisements release through 2026 and beyond. Every suggestion you send through our contact desk directly shapes new checklists, smarter filters, and clearer career guides for millions of first-generation government job aspirants across India.
            </p>
            <p>
              We also publish dedicated transparency resources—including our{' '}
              <Link href="/disclaimer" className="font-bold text-blue-700 hover:underline">
                Non-Affiliation Disclaimer
              </Link>
              ,{' '}
              <Link href="/privacy-policy" className="font-bold text-blue-700 hover:underline">
                Privacy &amp; Cookie Policy
              </Link>
              , and{' '}
              <Link href="/terms-and-conditions" className="font-bold text-blue-700 hover:underline">
                Terms &amp; Conditions
              </Link>
              —so students, parents, and educators know exactly how our platform operates, how notifications are sourced, and how to report any urgent correction.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 space-y-2">
            <h3 className="font-bold text-amber-900 text-sm">
              Independent Non-Government Disclosure
            </h3>
            <p className="leading-relaxed">
              {SITE_CONFIG.brandName} is an independent informational initiative and is neither managed, sponsored, endorsed, nor operated by the Government of India, any State Government, or any public recruitment commission. All informational guides are provided completely free of charge. Candidates must always confirm final eligibility, fees, and deadlines on the official website of the recruiting authority before applying.
            </p>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
