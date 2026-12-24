import { fitTitle } from '@/lib/seo-title';
import React from 'react';
import { ogImages } from '@/lib/og';
import Link from 'next/link';
import { Metadata } from 'next';
import { CalendarDays, ExternalLink, Info } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { buildAbsoluteUrl, fetchPublicJobs, fetchPublicSettings } from '@/lib/api-client';
import { formatDate, hostName } from '@/lib/job-format';
import { UpdateKind } from '@/types/job';

export type ExamUpdateConfig = {
  kind: UpdateKind;
  path: string;
  label: string;
  heading: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  action: string;
  awaitedLabel: string;
  tips: string[];
  faqs: { question: string; answer: string }[];
};

const OTHER_PAGES: { href: string; label: string }[] = [
  { href: '/admit-cards', label: 'Admit Cards' },
  { href: '/answer-keys', label: 'Answer Keys' },
  { href: '/results', label: 'Results' },
  { href: '/syllabus', label: 'Syllabus' },
  { href: '/govt-jobs', label: 'All Govt Jobs' }
];

export async function examUpdatesMetadata(cfg: ExamUpdateConfig): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, cfg.path);
  const fitted = fitTitle(cfg.metaTitle, settings.branding.brandName);
  return {
    title: fitted.title,
    description: cfg.metaDescription,
    alternates: { canonical },
    openGraph: { title: fitted.full, description: cfg.metaDescription, url: canonical, siteName: settings.branding.brandName, type: 'website', images: ogImages(settings) }
  };
}

/** Admit card, answer key, result or syllabus listing: released links first, then the ones still awaited. */
export default async function ExamUpdatesPage({ cfg }: { cfg: ExamUpdateConfig }) {
  const jobs = await fetchPublicJobs({ update: cfg.kind, limit: 250 });
  const released = jobs.filter((j) => j.updates?.[cfg.kind]?.status === 'released' && j.updates?.[cfg.kind]?.url);
  const awaited = jobs.filter((j) => !released.includes(j));

  return (
    <div className="min-h-screen flex flex-col text-slate-900" style={{ backgroundColor: 'var(--bg-page, #f4f7fb)' }}>
      <SiteStructuredData
        pageTitle={cfg.heading}
        pageDescription={cfg.metaDescription}
        pagePath={cfg.path}
        faqs={cfg.faqs}
        itemList={released.map((j) => ({ name: `${j.title} ${cfg.label}`, url: `/jobs/${j.slug}` }))}
      />
      <Header />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        <Breadcrumbs items={[{ label: cfg.label }]} />

        <section className="ga-exam-head rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">{cfg.heading}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{cfg.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {OTHER_PAGES.filter((p) => p.href !== cfg.path).map((p) => (
              <Link key={p.href} href={p.href} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700">
                {p.label}
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="released" className="space-y-3">
          <h2 id="released" className="text-lg font-bold text-slate-900">Released ({released.length})</h2>
          {released.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
              No {cfg.label.toLowerCase()} links are out yet for the jobs we follow. This page updates as soon as the recruiting organisations release them.
            </p>
          ) : (
            <ul className="ga-exam divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {released.map((j) => {
                const u = j.updates![cfg.kind]!;
                return (
                  <li key={j.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/jobs/${j.slug}`} className="text-[15px] font-semibold text-slate-900 hover:text-blue-700">{j.title}</Link>
                      <p className="text-xs text-slate-500">
                        {j.organization}
                        {u.date ? ` • Released ${formatDate(u.date)}` : ''}
                        {u.note ? ` • ${u.note}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link href={`/jobs/${j.slug}#links`} className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Details</Link>
                      <a
                        href={u.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        data-track={`${cfg.kind}_click`}
                        data-label={j.title}
                        title={`Opens ${hostName(u.url)}`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white hover:bg-blue-800"
                      >
                        {cfg.action} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {awaited.length > 0 && (
          <section aria-labelledby="awaited" className="space-y-3">
            <h2 id="awaited" className="text-lg font-bold text-slate-900">{cfg.awaitedLabel} ({awaited.length})</h2>
            <ul className="ga-exam divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {awaited.map((j) => {
                const u = j.updates?.[cfg.kind];
                return (
                  <li key={j.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/jobs/${j.slug}`} className="text-[15px] font-semibold text-slate-900 hover:text-blue-700">{j.title}</Link>
                      <p className="text-xs text-slate-500">
                        {j.organization}
                        {u?.note ? ` • ${u.note}` : ''}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                      {u?.date ? `Expected ${formatDate(u.date)}` : j.examDate ? `Exam ${formatDate(j.examDate)}` : 'Not released yet'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900"><Info className="h-4 w-4 text-blue-700" aria-hidden /> Before you download</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              {cfg.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Common questions</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {cfg.faqs.map((f) => (
                <div key={f.question}>
                  <dt className="font-semibold text-slate-800">{f.question}</dt>
                  <dd className="text-slate-600">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <p className="text-xs text-slate-500">
          Every link on this page goes to the recruiting organisation&apos;s own website.
        </p>
      </main>
      <Footer />
    </div>
  );
}
