import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  ClipboardCheck,
  UserCheck
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import JobFacts from '@/components/JobFacts';
import InfoTable from '@/components/InfoTable';
import ImportantLinks from '@/components/ImportantLinks';
import StructuredData from '@/components/StructuredData';
import AdSlot from '@/components/AdSlot';
import JobCard from '@/components/JobCard';
import JobActionsBar from '@/components/JobActionsBar';
import { getAllJobs, getJobBySlug, getRelatedJobs, slugify } from '@/lib/jobs-service';
import { SITE_CONFIG, buildCanonicalUrl, toIsoDate } from '@/lib/site-config';
import { buildJobDeepDiveContent } from '@/lib/editorial-job-guides';

interface JobPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const jobs = getAllJobs();
  return jobs.map((job) => ({
    slug: job.slug
  }));
}

export async function generateMetadata({ params }: JobPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) {
    return { title: 'Notification Not Found' };
  }

  const title = `${job.organization} ${job.postNames[0]} Recruitment 2026 – ${job.totalVacancies.toLocaleString()} Posts, Eligibility & Apply`;
  const description = `${job.organization} recruitment notification for ${job.totalVacancies.toLocaleString()} ${job.postNames.join(', ')} vacancies. Check eligibility (${job.qualifications.join(', ')}), age limit (${job.minAge}–${job.maxAge}), salary (${job.salary}), last date (${job.lastDateToApply}), and official apply link.`;
  const canonicalUrl = buildCanonicalUrl(`/jobs/${job.slug}`);
  const publishedIso = toIsoDate(job.notificationDate) || '2026-01-01';
  const modifiedIso = toIsoDate(job.lastUpdated);

  return {
    title,
    description,
    keywords: [
      job.title,
      `${job.orgAbbreviation} recruitment 2026`,
      ...job.postNames,
      `${job.department} govt jobs`,
      ...job.qualifications.map((q) => `${q} govt jobs`)
    ],
    alternates: {
      canonical: canonicalUrl
    },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.brandName}`,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.brandName,
      type: 'article',
      publishedTime: `${publishedIso}T09:00:00+05:30`,
      ...(modifiedIso ? { modifiedTime: `${modifiedIso}T09:00:00+05:30` } : {})
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description
    }
  };
}

export default async function JobDetailPage({ params }: JobPageProps) {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(`/jobs/${job.slug}`);
  const relatedJobs = getRelatedJobs(job, 2);
  const deepDive = buildJobDeepDiveContent(job);

  const getStatusBadgeStyle = () => {
    switch (job.status) {
      case 'Open':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Upcoming':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'Closed':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <StructuredData
        job={job}
        canonicalUrl={canonicalUrl}
        faqs={deepDive.expandedFaqs}
      />

      <div className="shrink-0 z-40 w-full">
        <Header />
      </div>

      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <Breadcrumbs
          items={[
            { label: 'Govt Jobs', href: '/govt-jobs' },
            { label: job.department, href: `/jobs-by-department/${slugify(job.department)}` },
            { label: job.organization }
          ]}
        />

        <article className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-8 mt-4">
          {/* Top Header Section */}
          <div className="space-y-4 border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  {job.organization}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {job.orgType}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border shadow-2xs ${getStatusBadgeStyle()}`}
                >
                  ● {job.status}
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              {job.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  Notification Date: <strong className="text-slate-700">{job.notificationDate}</strong>
                </span>
                {job.lastUpdated && (
                  <span>
                    Last Reviewed: <strong className="text-blue-700">{job.lastUpdated}</strong>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  By <strong className="text-slate-700">{SITE_CONFIG.editorialTeamName}</strong>
                </span>
              </div>

              <JobActionsBar title={job.title} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="inline-flex items-center gap-2 text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cross-Checked Against Official Notification ({job.sourceAuthorityName})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {deepDive.keywords.slice(0, 4).map((kw) => (
                  <span
                    key={kw}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* AEO / GEO Quick Answer Summary Box */}
          <div
            data-aeo-summary="true"
            className="rounded-2xl bg-gradient-to-br from-blue-50 via-sky-50/70 to-emerald-50/40 border border-blue-200/90 p-5 space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-800">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Quick Summary (Key Takeaways)</span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed font-medium">
              {deepDive.quickTakeaway}
            </p>
          </div>

          {/* Quick Facts Grid */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
              Key Highlights at a Glance
            </h2>
            <JobFacts job={job} />
          </div>

          {/* Original Overview & Role Career Context */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Recruitment Overview &amp; Career Scope
            </h2>
            <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed bg-slate-50/70 p-5 rounded-2xl border border-slate-200/80 space-y-3">
              <p>{job.overview}</p>
              {deepDive.roleContextParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {/* Ad Container Placement (hidden automatically when AdSense ID is unset) */}
          <AdSlot format="horizontal" />

          {/* Important Dates Table */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Important Dates &amp; Schedule</span>
            </h2>
            <InfoTable
              columns={[
                {
                  header: 'Recruitment Event / Milestone',
                  accessor: (item) => (
                    <span className="font-semibold text-slate-900">{item.event}</span>
                  )
                },
                {
                  header: 'Official Date',
                  accessor: (item) => (
                    <span className="font-mono text-xs font-bold text-slate-700">{item.date}</span>
                  )
                },
                {
                  header: 'Current Status',
                  accessor: (item) =>
                    item.isPassed ? (
                      <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        Completed
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                        Active / Upcoming
                      </span>
                    )
                }
              ]}
              data={job.importantDates}
            />
          </div>

          {/* Vacancy Details Table */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Post-Wise Vacancy Distribution
            </h2>
            <InfoTable
              columns={[
                {
                  header: 'Name of Post / Cadre',
                  accessor: (item) => (
                    <span className="font-bold text-slate-900">{item.post}</span>
                  )
                },
                {
                  header: 'Total Vacancies',
                  accessor: (item) => (
                    <span className="font-bold text-blue-700">{item.vacancies.toLocaleString()}</span>
                  )
                },
                {
                  header: 'Eligibility & Qualification',
                  accessor: (item) => (
                    <span className="text-xs text-slate-600">{item.qualification}</span>
                  )
                },
                {
                  header: 'Pay Scale',
                  accessor: (item) => (
                    <span className="text-xs font-semibold text-emerald-700">{item.payScale}</span>
                  )
                }
              ]}
              data={job.vacancyDetails}
            />
          </div>

          {/* Eligibility & Qualification Section */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Eligibility Criteria &amp; Educational Qualifications
            </h2>
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 text-xs sm:text-sm text-slate-700">
              <p>
                <strong>Educational Requirement:</strong> {job.eligibilityCriteria.education}
              </p>
              <p>
                <strong>Nationality / Domicile:</strong> {job.eligibilityCriteria.nationality}
              </p>
              {job.eligibilityCriteria.physicalStandards && (
                <p>
                  <strong>Physical Standards:</strong> {job.eligibilityCriteria.physicalStandards}
                </p>
              )}
              {job.eligibilityCriteria.experience && (
                <p>
                  <strong>Experience:</strong> {job.eligibilityCriteria.experience}
                </p>
              )}
            </div>
          </div>

          {/* Age Limit & Age Relaxation */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Age Limit &amp; Category Relaxations
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Candidate age must fall between <strong>{job.minAge} and {job.maxAge} years</strong> as per the cutoff rules in the official advertisement. Statutory upper-age relaxations apply as follows:
            </p>
            <InfoTable
              columns={[
                {
                  header: 'Reserved Category',
                  accessor: (item) => (
                    <span className="font-semibold text-slate-900">{item.category}</span>
                  )
                },
                {
                  header: 'Permissible Age Relaxation',
                  accessor: (item) => (
                    <span className="font-bold text-indigo-700">{item.relaxation}</span>
                  )
                }
              ]}
              data={job.ageRelaxation}
            />
          </div>

          {/* Application Fee Section */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Application Fee &amp; Payment Mode
            </h2>
            <InfoTable
              columns={[
                {
                  header: 'Candidate Category',
                  accessor: (item) => (
                    <span className="font-semibold text-slate-900">{item.category}</span>
                  )
                },
                {
                  header: 'Payable Amount',
                  accessor: (item) => (
                    <span className="font-bold text-emerald-800">{item.fee}</span>
                  )
                }
              ]}
              data={job.feeDetails}
            />
            <p className="text-xs text-slate-500">
              Note: Always pay applicable examination fees strictly inside the authorized recruitment payment gateway linked below.
            </p>
          </div>

          {/* Selection Process & Preparation Strategy */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Selection Process &amp; Preparation Strategy
            </h2>
            <div className="space-y-2">
              {job.selectionProcess.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800"
                >
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <span className="font-medium">{step}</span>
                </div>
              ))}
            </div>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed pt-1">
              {deepDive.prepStrategyParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {/* Salary / Pay Scale Details (Accurate for Permanent vs Walk-in/Apprentice) */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {job.isWalkIn ? 'Stipend / Consolidated Compensation Details' : 'Salary Structure & Service Benefits'}
            </h2>
            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-slate-800 space-y-2">
              <div className="text-xl sm:text-2xl font-black text-emerald-900">
                {job.salary}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {job.isWalkIn
                  ? `This engagement pays the notified stipend or consolidated remuneration shown above. Check the official notification PDF for contract duration, renewal terms, and any applicable TA/medical norms.`
                  : `Regular appointees under ${job.organization} receive starting basic pay as per the notified scale along with standard allowances (DA, HRA, TA, medical coverage, and pension/NPS benefits) governed by ${job.orgType} service rules.`}
              </p>
            </div>
          </div>

          {/* How to Apply Section */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              How to Apply for {job.organization} Recruitment
            </h2>
            <ol className="space-y-2.5">
              {job.howToApply.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80"
                >
                  <span className="font-bold text-blue-700 text-xs shrink-0 mt-0.5">
                    Step {idx + 1}:
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Document Readiness Checklist & Common Mistakes to Avoid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                <span>Document Readiness Checklist</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {deepDive.documentChecklist.map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3">
              <h3 className="font-bold text-amber-950 text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Common Form Mistakes to Avoid</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-amber-950/90">
                {deepDive.mistakesToAvoid.map((mistake, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-amber-700">•</span>
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Important Links */}
          <ImportantLinks job={job} />

          {/* FAQs Section */}
          {deepDive.expandedFaqs.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600" />
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  Frequently Asked Questions (FAQs)
                </h2>
              </div>
              <div className="space-y-3">
                {deepDive.expandedFaqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <h3 className="font-bold text-slate-900 text-sm">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Taxonomy Tags */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Browse Related Categories &amp; Archives
            </h3>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/jobs-by-department/${slugify(job.department)}`}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
              >
                Department: {job.department}
              </Link>
              {job.qualifications.map((q) => (
                <Link
                  key={q}
                  href={`/jobs-by-qualification/${slugify(q)}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                >
                  Jobs for {q}
                </Link>
              ))}
              {job.state.map((s) => (
                <Link
                  key={s}
                  href={`/jobs-by-state/${slugify(s)}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  Jobs in {s}
                </Link>
              ))}
              {job.postNames.map((p) => (
                <Link
                  key={p}
                  href={`/jobs-by-post/${slugify(p)}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                >
                  Post: {p}
                </Link>
              ))}
            </div>
          </div>
        </article>

        {/* Related Jobs Section */}
        {relatedJobs.length > 0 && (
          <section className="mt-8 space-y-4 no-print">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Similar Recruitments You May Qualify For
              </h2>
              <Link
                href="/govt-jobs"
                className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedJobs.map((rj) => (
                <JobCard key={rj.id} job={rj} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
