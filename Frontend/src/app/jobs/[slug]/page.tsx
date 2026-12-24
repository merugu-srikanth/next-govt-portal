import { fitTitle, fitDescription } from '@/lib/seo-title';
import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, Building2, CalendarClock, CheckCircle2, ExternalLink, FileDown, Info } from 'lucide-react';
import Header from '@/components/Header';
import AgeToast from '@/components/AgeToast';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import JobFacts from '@/components/JobFacts';
import InfoTable from '@/components/InfoTable';
import ImportantLinks from '@/components/ImportantLinks';
import StructuredData from '@/components/StructuredData';
import { districtPin, NEW_DELHI_PIN, STATE_CAPITAL, cityPin, realDistrict } from '@/lib/pincode';
import AdSlot from '@/components/AdSlot';
import ShareBar from '@/components/ShareBar';
import JobCard from '@/components/JobCard';
import PageFeedback from '@/components/PageFeedback';
import JobActionsBar from '@/components/JobActionsBar';
import SaveButton from '@/components/app/SaveButton';
import JobAlertsCta from '@/components/JobAlertsCta';
import AgeCheck from '@/components/AgeCheck';
import { buildJobArticle } from '@/lib/job-article';
import { daysUntil, formatDate, hostName, jobSummary, sitePostedUpdated } from '@/lib/job-format';
import {
  buildAbsoluteUrl,
  fetchPublicJobBySlug,
  fetchPublicJobs,
  fetchPublicSettings,
  filterByPost,
  MIN_JOBS_FOR_POST_PAGE,
  slugify,
  qualificationSlug
} from '@/lib/api-client';

/**
 * The job's own address for the canonical tag. A saved canonical that points to another /jobs/ page
 * (usually the job's old slug, which now redirects back here) would make a loop, so it is ignored.
 */
function jobCanonicalPath(job: { slug: string; seo?: { canonicalUrl?: string } }): string {
  const own = `/jobs/${job.slug}`;
  const saved = job.seo?.canonicalUrl?.trim();
  if (!saved) return own;
  const path = saved.replace(/^https?:\/\/[^/]+/i, '').replace(/\/+$/, '');
  return path.startsWith('/jobs/') && path !== own ? own : saved;
}
import { toIsoDate } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

interface JobPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: JobPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [result, settings] = await Promise.all([
    fetchPublicJobBySlug(slug),
    fetchPublicSettings()
  ]);
  if (!result) {
    return { title: 'Notification Not Found' };
  }

  const { job } = result;
  const seo = job.seo || {};
  // A stored meta title cut mid-year ("… Jobs 202") loses that tail
  const rawTitle = (seo.metaTitle || job.title)
    .replace(/\s+(?:Jobs|Recruitment)\s+(?:2|20|202)$/, '')
    .replace(/\b1 Posts\b/, '1 Post');
  const abbr = (job.orgAbbreviation || '').trim();
  let baseTitle =
    abbr && !rawTitle.toLowerCase().includes(abbr.toLowerCase()) ? `${abbr} ${rawTitle}` : rawTitle;
  // Short titles ("IGRUA Assistant – 3 Posts") get "Recruitment 2026" so they say what the page is
  if (`${baseTitle} | ${settings.branding.brandName}`.length < 50 && !/20\d\d/.test(baseTitle)) {
    const year = (job.lastDateToApply || job.notificationDate || '').match(/20\d\d/)?.[0] || String(new Date().getFullYear());
    baseTitle = /( – \d+ Posts?)$/.test(baseTitle)
      ? baseTitle.replace(/( – \d+ Posts?)$/, ` Recruitment ${year}$1`)
      : `${baseTitle} Recruitment ${year}`;
  }
  const fitted = fitTitle(baseTitle, settings.branding.brandName, true);
  const title = fitted.full;
  const description = fitDescription(seo.metaDescription || job.overview || job.title, 157);
  const canonicalUrl = buildAbsoluteUrl(
    settings.seo.siteUrl,
    jobCanonicalPath(job)
  );
  const publishedIso = toIsoDate(job.notificationDate) || '2026-01-01';
  const modifiedIso = toIsoDate(job.lastUpdated);

  return {
    title: fitted.title,
    description,
    keywords:
      seo.keywords && seo.keywords.length > 0
        ? seo.keywords
        : [
            job.title,
            `${job.orgAbbreviation || job.department} recruitment 2026`,
            ...(job.postNames || []),
            `${job.department} govt jobs`,
            ...(job.qualifications || []).map((q) => `${q} govt jobs`)
          ],
    alternates: {
      canonical: canonicalUrl
    },
    ...(seo.noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: seo.ogTitle || title,
      description: seo.ogDescription || description,
      url: canonicalUrl,
      siteName: settings.branding.brandName,
      type: 'article',
      publishedTime: `${publishedIso}T09:00:00+05:30`,
      ...(modifiedIso ? { modifiedTime: `${modifiedIso}T09:00:00+05:30` } : {}),
      images: [{ url: seo.ogImage || `${canonicalUrl}/opengraph-image`, width: 1200, height: 630, alt: title }]
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.ogTitle || title,
      description: seo.ogDescription || description,
      images: [seo.ogImage || `${canonicalUrl}/opengraph-image`]
    }
  };
}

export default async function JobDetailPage({ params }: JobPageProps) {
  const { slug } = await params;
  const [result, settings] = await Promise.all([
    fetchPublicJobBySlug(slug),
    fetchPublicSettings()
  ]);

  if (!result) {
    notFound();
  }
  // Old address of a job whose URL was changed: send visitors and Google to the current one (301)
  if (result.job.slug && result.job.slug !== decodeURIComponent(slug)) {
    permanentRedirect(`/jobs/${result.job.slug}`);
  }

  const { job, relatedJobs } = result;
  const canonicalUrl = buildAbsoluteUrl(
    settings.seo.siteUrl,
    jobCanonicalPath(job)
  );
  const closed = job.status === 'Closed';
  const sitePosted = sitePostedUpdated(job);
  // Link only post pages that are indexed (2+ jobs). One-job post pages are noindex, and linking them
  // from every job only fills Search Console with "Excluded by noindex" URLs.
  const allJobs = await fetchPublicJobs().catch(() => []);
  const postLinks = job.postNames
    .filter((p) => filterByPost(allJobs, slugify(p)).jobs.length >= MIN_JOBS_FOR_POST_PAGE)
    .slice(0, 6);
  const daysLeft = closed ? null : daysUntil(job.lastDateToApply);
  const countdown =
    daysLeft === null || daysLeft < 0 ? '' : daysLeft === 0 ? 'Last day today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`;
  const eligibility = [
    ['Education', job.eligibilityCriteria.education],
    ['Experience', job.eligibilityCriteria.experience],
    ['Nationality / domicile', job.eligibilityCriteria.nationality],
    ['Physical standards', job.eligibilityCriteria.physicalStandards]
  ].filter((row): row is [string, string] => Boolean(row[1]));

  // The table of contents lists only the sections this notification has
  const sections = [
    { id: 'glance', label: 'At a glance', show: true },
    { id: 'overview', label: 'About this recruitment', show: true },
    { id: 'dates', label: 'Important dates', show: job.importantDates.length > 0 || Boolean(job.lastDateToApply) },
    { id: 'vacancies', label: 'Vacancies', show: job.vacancyDetails.length > 0 },
    { id: 'eligibility', label: 'Eligibility and age', show: true },
    { id: 'fee', label: 'Application fee', show: job.feeDetails.length > 0 || Boolean(job.applicationFee) },
    { id: 'selection', label: 'Selection process', show: job.selectionProcess.length > 0 },
    { id: 'apply', label: 'How to apply', show: true },
    { id: 'prepare', label: 'Preparation and documents', show: true },
    { id: 'links', label: 'Official links & updates', show: true },
    { id: 'faqs', label: 'FAQs', show: job.faqs.length > 0 }
  ].filter((s) => s.show);
  const has = (id: string) => sections.some((s) => s.id === id);

  const applyButton = (className: string) =>
    job.officialApplyUrl && !closed ? (
      <a href={job.officialApplyUrl} target="_blank" rel="noopener noreferrer nofollow" data-track="apply_click" data-label={job.title}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white hover:bg-blue-800 ${className}`}>
        Apply on official site <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
    ) : null;
  const pdfButton = (className: string) =>
    job.officialNotificationPdf ? (
      <a href={job.officialNotificationPdf} target="_blank" rel="noopener noreferrer nofollow" data-track="pdf_click" data-label={job.title}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 hover:bg-slate-50 ${className}`}>
        <FileDown className="h-4 w-4" aria-hidden /> Notification
      </a>
    ) : null;

  const heading = 'flex items-center gap-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl';
  const section = 'scroll-mt-24 space-y-4';
  const story = buildJobArticle(job);
  const prose = (paragraphs: string[]) => (
    <div className="space-y-3 text-[15px] leading-7 text-slate-700">
      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
  // Section numbers follow what is actually on the page
  const order = ['glance', 'overview', 'dates', 'vacancies', 'eligibility', 'fee', 'selection', 'apply', 'prepare', 'links', 'faqs'].filter(has);
  const title = (id: string, text: string) => (
    <h2 className={heading}>
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-navy)] text-sm font-extrabold text-white">
        {String(order.indexOf(id) + 1).padStart(2, '0')}
      </span>
      {text}
    </h2>
  );

  // PIN for the JobPosting address when the notice gives none (district head post office)
  // PIN for the JobPosting address, in order: admin's PIN field, PIN written in the notice, the
  // district's post office, and last the state capital (or New Delhi), so it is never missing.
  const givenPin = /^[1-9]\d{5}$/.test((job.pinCode || '').trim()) ? (job.pinCode as string).trim() : null;
  const hasPin = /\b[1-9]\d{2}\s?\d{3}\b/.test(job.jobLocation || '');
  const allIndia = (job.state ?? []).some((s) => /all india/i.test(s));
  const district = realDistrict(job.district);
  let pin = givenPin;
  let fallbackLocality: string | undefined;
  if (!pin && !hasPin) {
    if (district) pin = (await districtPin(district, allIndia ? undefined : job.state?.[0])) ?? cityPin(district);
    if (!pin) {
      const capital = allIndia ? undefined : STATE_CAPITAL[(job.state?.[0] ?? '').toLowerCase().replace(/ & /g, ' and ')];
      pin = capital?.pin ?? NEW_DELHI_PIN;
      // The address then names the city the PIN belongs to; the street line still says the real place
      fallbackLocality = capital?.city ?? 'New Delhi';
    }
  }

  // How much of the application period has passed
  const startIso = toIsoDate(job.applyStartDate) || toIsoDate(job.notificationDate);
  const endIso = toIsoDate(job.lastDateToApply);
  const span = startIso && endIso ? Date.parse(endIso.slice(0, 10)) - Date.parse(startIso.slice(0, 10)) : 0;
  const remaining = daysUntil(job.lastDateToApply);
  const passed = span > 0 && remaining !== null ? Math.min(100, Math.max(0, 100 - ((remaining * 86_400_000) / span) * 100)) : null;
  const words = JSON.stringify([story, job.overview, job.descriptionHtml, job.faqs, job.howToApply]).split(/\s+/).length;
  const readMinutes = Math.max(2, Math.round(words / 200));

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <StructuredData job={job} canonicalUrl={canonicalUrl} faqs={job.faqs} districtPin={pin} fallbackLocality={fallbackLocality} />

      <div className="shrink-0 z-40 w-full contents">
        <Header />
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:py-6">
        <Breadcrumbs
          items={[
            { label: 'Govt Jobs', href: '/govt-jobs' },
            { label: job.department || '', href: `/jobs-by-department/${slugify(job.department || '')}` },
            { label: job.organization }
          ]}
        />

        {/* Hero */}
        <header className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1.5 bg-gradient-to-r from-[var(--primary-navy)] via-[var(--primary-blue)] to-[var(--accent-saffron)]" />
          <div className="space-y-4 p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className={`rounded-full px-3 py-1 ${closed ? 'bg-slate-200 text-slate-700' : job.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                {closed ? 'Applications closed' : job.status === 'Upcoming' ? 'Upcoming' : 'Applications open'}
              </span>
              {countdown && (
                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${daysLeft! <= 7 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden /> {countdown}
                </span>
              )}
              {job.isWalkIn && <span className="rounded-full bg-purple-100 px-3 py-1 text-purple-800">Walk-in</span>}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{job.orgType}</span>
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                <Building2 className="h-4 w-4 text-slate-400" aria-hidden /> {job.organization}
              </p>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">{job.title}</h1>
              <p data-aeo-summary="true" className="max-w-3xl text-[15px] leading-relaxed text-slate-600">{jobSummary(job)}</p>
            </div>

            {/* Dates on the left, buttons on the right; stacked on narrow screens */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8 empty:hidden">
            {passed !== null && (
              <div className="w-full min-w-0 space-y-1.5 md:flex-1">
                <div className="flex justify-between gap-3 text-xs font-semibold text-slate-500">
                  <span>Opened {formatDate(startIso as string)}</span>
                  <span>{closed ? 'Closed' : 'Closes'} {formatDate(job.lastDateToApply)}</span>
                </div>
                <div role="progressbar" aria-label="Application period passed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(passed)} className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${closed ? 'bg-slate-400' : passed > 75 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${passed}%` }} />
                </div>
              </div>
            )}

            <div className="hidden shrink-0 gap-2 sm:flex">
              {applyButton('')}
              {pdfButton('')}
            </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <p>
                {job.notificationDate && <>Notified {formatDate(job.notificationDate)} • </>}
                {sitePosted.posted ? <>Posted on {settings.branding.brandName}: {sitePosted.posted}</> : job.lastUpdated ? <>Updated {formatDate(job.lastUpdated)}</> : null}
                {sitePosted.updated && <> • Updated {sitePosted.updated}</>}
                {' '}• {readMinutes} min read
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <SaveButton variant="text" job={{ slug: job.slug, title: job.title, organization: job.organization, department: job.department, state: job.state, totalVacancies: job.totalVacancies, lastDateToApply: job.lastDateToApply }} />
                <JobActionsBar title={job.title} />
              </div>
            </div>
          </div>
        </header>

        <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
            {/* Mobile table of contents */}
            <details open className="ga-toc lg:hidden no-print">
              <summary>On this page</summary>
              <ul>
                {sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
              </ul>
            </details>

            <article className="space-y-9 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              {job.noteHtml && (
                <aside
                  role="note"
                  aria-label="Important note"
                  className="relative overflow-hidden rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-4 shadow-sm sm:p-5"
                >
                  <span className="absolute inset-y-0 left-0 w-1.5 bg-amber-500" aria-hidden />
                  <div className="flex items-start gap-3 pl-1">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
                      <AlertTriangle className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base font-extrabold uppercase tracking-wide text-amber-900">Important note</h2>
                      {/* Sanitized by the API before it is stored */}
                      <div
                        className="rich-text mt-1 text-[15px] font-medium leading-7 text-amber-950"
                        dangerouslySetInnerHTML={{ __html: job.noteHtml }}
                      />
                    </div>
                  </div>
                </aside>
              )}

              <section id="glance" className={section}>
                {title('glance', 'At a glance')}
                <JobFacts job={job} />
              </section>

              <ShareBar job={job} url={canonicalUrl} />

              <JobAlertsCta />

              <section id="overview" className={section}>
                {title('overview', 'About this recruitment')}
                {job.descriptionHtml ? (
                  // Sanitized by the API before it is stored
                  <div className="rich-text text-[15px] leading-7 text-slate-700" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />
                ) : (
                  job.overview && prose([job.overview])
                )}
                {prose(story.about)}
                {story.toCheck.length > 0 && (
                  <div className="rounded-2xl border-l-4 border-[var(--accent-saffron)] bg-orange-50/60 p-4">
                    <h3 className="text-sm font-bold text-slate-900">Confirm these in the official notification</h3>
                    <p className="mt-1 text-sm text-slate-600">This listing does not state them:</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                      {story.toCheck.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  </div>
                )}
              </section>

              <AdSlot position="top" />

              {has('dates') && (
                <section id="dates" className={section}>
                  {title('dates', 'Important dates')}
                  {prose(story.dates)}
                  {job.importantDates.length > 0 && <InfoTable
                    columns={[
                      { header: 'Event', accessor: (d) => <span className="font-medium">{d.event}</span> },
                      { header: 'Date', accessor: (d) => <span className="whitespace-nowrap font-semibold">{formatDate(d.date)}</span> },
                      { header: 'Status', accessor: (d) => d.isPassed
                          ? <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">Over</span>
                          : <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Upcoming</span> }
                    ]}
                    data={job.importantDates}
                  />}
                </section>
              )}

              {has('vacancies') && (
                <section id="vacancies" className={section}>
                  {title('vacancies', 'Post-wise vacancies')}
                  {prose(story.vacancies)}
                  <InfoTable
                    columns={[
                      { header: 'Post', accessor: (v) => <span className="font-semibold">{v.post}</span> },
                      { header: 'Vacancies', accessor: (v) => (v.vacancies ? v.vacancies.toLocaleString('en-IN') : '—') },
                      { header: 'Qualification', accessor: (v) => v.qualification || '—', className: 'min-w-[12rem]' },
                      { header: 'Pay scale', accessor: (v) => v.payScale || '—' }
                    ]}
                    data={job.vacancyDetails}
                  />
                </section>
              )}

              {has('eligibility') && (
                <section id="eligibility" className={section}>
                  {title('eligibility', 'Eligibility and age limit')}
                  {prose(story.eligibility)}
                  {eligibility.length > 0 && (
                    <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                      {eligibility.map(([label, value]) => (
                        <div key={label} className="grid gap-1 p-4 sm:grid-cols-[180px_1fr]">
                          <dt className="text-sm font-semibold text-slate-500">{label}</dt>
                          <dd className="text-[15px] leading-relaxed text-slate-800">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {job.ageLimit && <p className="text-[15px] text-slate-700">Age limit: <strong>{job.ageLimit}</strong></p>}
                  {job.ageRelaxation.length > 0 && (
                    <InfoTable
                      columns={[
                        { header: 'Category', accessor: (r) => <span className="font-medium">{r.category}</span> },
                        { header: 'Age relaxation', accessor: (r) => r.relaxation },
                        { header: 'Upper age works out to', accessor: (r) => {
                            const row = story.ageTable.find((a) => a.category === r.category);
                            return row ? <strong>{row.upperAge} years</strong> : 'See notification';
                          } }
                      ]}
                      data={job.ageRelaxation}
                    />
                  )}
                  {job.maxAge > 0 && !closed && (
                    <>
                      <AgeCheck minAge={job.minAge || 0} maxAge={job.maxAge} categories={story.ageTable}
                        onDate={(endIso || startIso || '2026-01-01').slice(0, 10)} onDateLabel={formatDate(job.lastDateToApply || job.notificationDate)} />
                      <AgeToast minAge={job.minAge || 0} maxAge={job.maxAge} categories={story.ageTable}
                        onDate={(endIso || startIso || '2026-01-01').slice(0, 10)} onDateLabel={formatDate(job.lastDateToApply || job.notificationDate)} />
                    </>
                  )}
                  {job.salary && (
                    <div className="rounded-2xl bg-emerald-50 p-4">
                      <h3 className="text-sm font-bold text-emerald-950">Pay offered</h3>
                      <p className="mt-1 text-lg font-extrabold text-emerald-900">{job.salary}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-700">This is the figure given for the recruitment. Take-home pay depends on allowances, deductions, place of posting and the terms of appointment, so read the pay section of the notification, including any probation or contract condition.</p>
                    </div>
                  )}
                </section>
              )}

              {has('fee') && (
                <section id="fee" className={section}>
                  {title('fee', 'Application fee')}
                  {prose(story.fee)}
                  {job.feeDetails.length > 0 && <InfoTable
                    columns={[
                      { header: 'Category', accessor: (f) => <span className="font-medium">{f.category}</span> },
                      { header: 'Fee', accessor: (f) => <span className="font-semibold">{f.fee}</span> }
                    ]}
                    data={job.feeDetails}
                  />}
                </section>
              )}

              {has('selection') && (
                <section id="selection" className={section}>
                  {title('selection', 'Selection process, stage by stage')}
                  <p className="text-[15px] leading-7 text-slate-700">This recruitment lists {story.stages.length} stage{story.stages.length === 1 ? '' : 's'}. The explanations under each one are general; marks and qualifying rules come from the notification.</p>
                  <ol className="relative space-y-3">
                    {story.stages.map((s, i) => (
                      <li key={i} className="relative flex gap-4">
                        <div className="flex flex-col items-center">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-4 border-blue-100 bg-blue-700 text-sm font-bold text-white">{i + 1}</span>
                          {i < story.stages.length - 1 && <span aria-hidden className="w-0.5 flex-1 bg-blue-100" />}
                        </div>
                        <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 p-4">
                          <h3 className="text-[15px] font-bold text-slate-900">{s.name}</h3>
                          <p className="mt-1 text-sm leading-6 text-slate-600">{s.meaning}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <AdSlot position="middle" />

              <section id="apply" className={section}>
                {title('apply', 'How to apply')}
                {prose(story.apply)}
                {job.howToApply.length > 0 && (
                  <ol className="relative space-y-4 border-l-2 border-blue-100 pl-6">
                    {job.howToApply.map((step, i) => (
                      <li key={i} className="relative text-[15px] leading-relaxed text-slate-700">
                        <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full border-2 border-blue-600 bg-white text-xs font-bold text-blue-700">{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
                <h3 className="pt-2 text-lg font-bold text-slate-900">After you submit</h3>
                {prose(story.afterApply)}
              </section>

              <section id="prepare" className={section}>
                {title('prepare', 'Preparation and documents')}
                <h3 className="text-lg font-bold text-slate-900">{story.preparation.title}</h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">General guidance, not part of the notification</p>
                {prose(story.preparation.paragraphs)}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <h3 className="mb-3 text-base font-bold text-slate-900">Documents to keep ready</h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {story.documents.map((d) => (
                        <li key={d} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-rose-50/60 p-5">
                    <h3 className="mb-3 text-base font-bold text-slate-900">Mistakes to avoid</h3>
                    <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                      {story.mistakes.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                </div>
              </section>

              {has('links') && (
                <section id="links" className={section}>
                  {title('links', 'Official links and exam updates')}
                  <ImportantLinks job={job} />
                </section>
              )}

              {has('faqs') && (
                <section id="faqs" className={section}>
                  {title('faqs', 'Frequently asked questions')}
                  <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
                    {job.faqs.map((faq, i) => (
                      <details key={i} className="group p-4" open={i === 0}>
                        <summary className="cursor-pointer text-[15px] font-semibold text-slate-900">{faq.question}</summary>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              <AdSlot position="bottom" />

              <aside className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4 text-xs leading-relaxed text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden />
                <p>
                  {settings.branding.brandName} is an independent information website, not a government body and not the recruiter.
                  {job.sourceAuthorityName && <> Recruiting authority: <strong>{job.sourceAuthorityName}</strong>.</>} Dates and rules can change; the official notification is final.
                  {' '}Found a mistake? <Link href="/contact" className="font-semibold text-blue-700 underline">Tell us</Link>.
                  {' '}<Link href="/editorial-policy" className="font-semibold text-blue-700 underline">Editorial policy</Link>
                </p>
              </aside>

              <nav aria-label="Related categories" className="flex flex-wrap gap-2 border-t border-slate-100 pt-6 no-print">
                {[
                  ...(job.department?.trim() ? [{ href: `/jobs-by-department/${slugify(job.department)}`, label: `${job.department} jobs` }] : []),
                  ...job.qualifications.map((q) => ({ href: `/jobs-by-qualification/${qualificationSlug(q)}`, label: `${q} jobs` })),
                  ...job.state.map((s) => ({ href: `/jobs-by-state/${slugify(s)}`, label: `Jobs in ${s}` })),
                  ...postLinks.map((p) => ({ href: `/jobs-by-post/${slugify(p)}`, label: p }))
                ].map((tag) => (
                  <Link key={tag.href} href={tag.href} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700">
                    {tag.label}
                  </Link>
                ))}
              </nav>
            </article>
          </div>

          {/* Desktop sidebar */}
          <aside className="sticky top-4 hidden space-y-4 lg:block no-print">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {job.lastDateToApply && (
                <div>
                  <p className="text-xs font-medium text-slate-500">{closed ? 'Closed on' : 'Last date to apply'}</p>
                  <p className="text-xl font-extrabold text-slate-900">{formatDate(job.lastDateToApply)}</p>
                  {countdown && <p className="text-xs font-semibold text-rose-700">{countdown}</p>}
                </div>
              )}
              {applyButton('w-full')}
              {pdfButton('w-full')}
              {job.officialApplyUrl && <p className="truncate text-[11px] text-slate-500">Official site: {hostName(job.officialApplyUrl)}</p>}
            </div>
            <nav aria-label="On this page" className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="mb-2 text-sm font-bold">On this page</p>
              <ul className="space-y-1">
                {sections.map((s) => (
                  <li key={s.id}><a href={`#${s.id}`} className="block rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-700">{s.label}</a></li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>

        <PageFeedback inline />

        {relatedJobs.length > 0 && (
          <section className="mt-8 space-y-4 no-print">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">Similar jobs</h2>
              <Link href="/govt-jobs" className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
                View all <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {relatedJobs.map((rj) => <JobCard key={rj.id} job={rj} />)}
            </div>
          </section>
        )}

        {/* Mobile action bar: stays within the page, so it never covers the footer */}
        {((job.officialApplyUrl && !closed) || job.officialNotificationPdf) && (
          <div className="sticky bottom-0 z-30 -mx-4 mt-5 flex gap-2 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden no-print">
            {applyButton('flex-1')}
            {pdfButton(job.officialApplyUrl && !closed ? '' : 'flex-1')}
          </div>
        )}
      </main>

      <Footer feedback={false} />
    </div>
  );
}
