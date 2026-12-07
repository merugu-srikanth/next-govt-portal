import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { BadgeCheck, BookOpen, CalendarClock, FileSearch, Mail, ShieldCheck } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import { buildAbsoluteUrl, fetchPublicSettings } from '@/lib/api-client';

export const dynamic = 'force-dynamic';

const TEAM_NAME = 'Govt Career Alerts Team';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/team');
  const description = `${TEAM_NAME}: the editorial desk that reads official government recruitment notifications and turns them into clear, checked job updates.`;
  return {
    title: `${TEAM_NAME} – Editorial Desk & How We Work`,
    description,
    alternates: { canonical },
    openGraph: { title: `${TEAM_NAME} | ${settings.branding.brandName}`, description, url: canonical, siteName: settings.branding.brandName, type: 'profile' }
  };
}

const DESKS = [
  { icon: FileSearch, title: 'Notification desk', text: 'Reads each official notification PDF and pulls out posts, vacancies, eligibility, age, fees, dates and the selection process.' },
  { icon: BadgeCheck, title: 'Verification desk', text: 'Checks every fact against the source PDF and the organisation’s website before a job is published, and marks anything the notification does not state.' },
  { icon: CalendarClock, title: 'Exam updates desk', text: 'Follows each published job after the last date and adds admit card, answer key, result and syllabus links as they are released.' },
  { icon: BookOpen, title: 'Guides desk', text: 'Writes the plain-language explanations, application steps and preparation notes that sit alongside the official details.' }
];

const PROMISES = [
  'Every job links to the recruiting organisation’s own notification and website.',
  'If a detail is not in the notification, we say so instead of guessing.',
  'Corrections are made as soon as an organisation issues a corrigendum or a reader reports an error.',
  'We never ask candidates for money, passwords or OTPs, and we do not sell jobs.'
];

export default async function TeamPage() {
  const settings = await fetchPublicSettings();
  const siteUrl = settings.seo.siteUrl || 'https://govtcareeralerts.com';
  const email = settings.branding.supportEmail || 'info@govtcareeralerts.com';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${siteUrl}/team`,
    mainEntity: {
      '@type': 'Organization',
      name: TEAM_NAME,
      url: `${siteUrl}/team`,
      email,
      parentOrganization: { '@type': 'Organization', name: settings.branding.brandName, url: siteUrl },
      description: 'Editorial desk that publishes verified government job notifications, admit cards, answer keys and results.'
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900" style={{ backgroundColor: 'var(--bg-page, #f4f7fb)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
        <Breadcrumbs items={[{ label: 'Our Team' }]} />

        <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-2xl font-black text-white" aria-hidden>
            GCA
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Author profile</p>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{TEAM_NAME}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every job, admit card, answer key and result on {settings.branding.brandName} is prepared and checked by our editorial team. We read the official notification, confirm the details with the
              recruiting organisation&apos;s website and write it up in plain language so candidates can decide quickly and apply safely.
            </p>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {DESKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-bold"><Icon className="h-4 w-4 text-blue-700" aria-hidden /> {title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden /> Our editorial promise</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
            {PROMISES.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <p className="mt-4 text-sm text-slate-600">
            Read more in our <Link href="/editorial-policy" className="font-semibold text-blue-700 hover:underline">editorial policy</Link> and{' '}
            <Link href="/disclaimer" className="font-semibold text-blue-700 hover:underline">disclaimer</Link>.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Follow the latest updates</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ['/govt-jobs', 'All Govt Jobs'],
              ['/admit-cards', 'Admit Cards'],
              ['/answer-keys', 'Answer Keys'],
              ['/results', 'Results'],
              ['/syllabus', 'Syllabus']
            ].map(([href, label]) => (
              <Link key={href} href={href} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700">{label}</Link>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
            <Mail className="h-4 w-4 text-slate-400" aria-hidden /> Found an error? Write to <a href={`mailto:${email}`} className="font-semibold text-blue-700 hover:underline">{email}</a>
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
