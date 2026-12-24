import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { buildAbsoluteUrl, computeTaxonomies, fetchPublicJobs, fetchPublicSettings } from '@/lib/api-client';
import { ogImages } from '@/lib/og';
import { qualificationIcon } from '@/lib/portal-icons';
import { fitTitle } from '@/lib/seo-title';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';

export const dynamic = 'force-dynamic';

const DESCRIPTION =
  'Govt jobs by qualification: 10th pass, 12th pass, ITI, diploma, graduate and post-graduate openings, each checked against the official notice.';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/jobs-by-qualification');
  const fitted = fitTitle('Govt Jobs by Qualification 2026', settings.branding.brandName);
  return {
    title: fitted.title,
    description: DESCRIPTION,
    alternates: { canonical },
    openGraph: {
      title: fitted.full,
      description: DESCRIPTION,
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website',
      images: ogImages(settings)
    }
  };
}

export default async function QualificationsDirectoryPage() {
  const allJobs = await fetchPublicJobs();
  const { qualifications } = computeTaxonomies(allJobs);
  const list = [...qualifications].sort((a, b) => b.count - a.count);

  return (
    <div className="min-h-screen flex flex-col text-slate-900" style={{ backgroundColor: 'var(--bg-page, #f4f7fb)' }}>
      <SiteStructuredData
        pageTitle="Government Jobs by Qualification 2026"
        pageDescription={DESCRIPTION}
        pagePath="/jobs-by-qualification"
        itemList={list.map((q) => ({ name: `${q.name} Govt Jobs`, url: `/jobs-by-qualification/${q.slug}` }))}
      />

      <Header />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-6 w-full space-y-6">
        <Breadcrumbs items={[{ label: 'Govt Jobs', href: '/govt-jobs' }, { label: 'Jobs by Qualification' }]} />

        <section className="ga-exam-head bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <GraduationCap className="w-3.5 h-3.5" /> Qualification Directory
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Government Jobs by Qualification 2026
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
            Pick your highest qualification to see the open Central and State government jobs you can apply for. Always
            confirm the exact eligibility, age limit and last date in the official notification before you apply.
          </p>
        </section>

        {list.length > 0 ? (
          <div className="ga-dir grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {list.map((q, i) => (
              <Link
                key={`${q.slug}-${i}`}
                href={`/jobs-by-qualification/${q.slug}`}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div className="flex items-start justify-between">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qualificationIcon(q.name)} alt="" width={56} height={56} loading="lazy" decoding="async" className="ga-3d" />
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                    {q.count} {q.count === 1 ? 'Notification' : 'Notifications'}
                  </span>
                </div>
                <h2 className="font-extrabold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                  {q.name} Govt Jobs
                </h2>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                  <span>View Openings</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm font-semibold text-slate-700">
            No open notifications right now. <Link href="/govt-jobs" className="text-blue-700 underline">See all govt jobs</Link>.
          </p>
        )}
      </main>

      <Footer />
    </div>
  );
}
