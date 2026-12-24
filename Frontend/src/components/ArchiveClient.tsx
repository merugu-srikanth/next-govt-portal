'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  Briefcase,
  ArrowRight,
  Search,
  LayoutGrid,
  List,
  ShieldCheck,
  X
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import Breadcrumbs, { BreadcrumbItem } from './Breadcrumbs';
import JobCard from './JobCard';
import JobCardRow from './JobCardRow';
import EditorialGuideSection, { EditorialGuideData } from './EditorialGuideSection';
import { JobNotification } from '@/types/job';
import { normalizePath } from '@/lib/site-config';
import { MAP_STATES, jobInState } from '@/lib/india-states';
import { useAllJobs } from '@/lib/use-all-jobs';
import ListStatus from './ListStatus';

export interface ArchiveClientProps {
  title: string;
  badge?: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  /** First cards of the list; the rest downloads when the visitor filters or asks for more. */
  firstJobs: JobNotification[];
  /** Ids of the whole list in order; undefined when firstJobs already is the whole list. */
  ids?: string[];
  totalJobs: number;
  totalVacancies: number;
  /** Jobs matching initialState (all jobs when there is none). */
  baseCount: number;
  stateCounts: Record<string, number>;
  relatedTaxonomies?: Array<{ label: string; href: string }>;
  editorialGuide: EditorialGuideData;
  emptyStateMessage?: string;
  /** Show a State / UT filter; initialState is a state slug (from ?state=). */
  showStateFilter?: boolean;
  initialState?: string;
}

export default function ArchiveClient({
  title,
  badge,
  description,
  breadcrumbs,
  firstJobs,
  ids,
  totalJobs,
  totalVacancies,
  baseCount,
  stateCounts,
  relatedTaxonomies,
  editorialGuide,
  emptyStateMessage,
  showStateFilter = false,
  initialState = ''
}: ArchiveClientProps) {
  const { jobs, ready, failed, load } = useAllJobs(firstJobs, ids, ids === undefined);
  const [filterQuery, setFilterQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  // Render a first batch only; keeps the page light. More cards on "Show more".
  const [shown, setShown] = useState(24);
  const [stateFilter, setStateFilter] = useState(
    MAP_STATES.some((m) => m.slug === initialState) ? initialState : ''
  );

  /** Every state with how many of these notifications name it. */
  const stateOptions = useMemo(
    () => MAP_STATES.map((m) => ({ ...m, count: stateCounts[m.slug] || 0 })).sort((a, b) => a.name.localeCompare(b.name)),
    [stateCounts]
  );

  const selectedStateName = MAP_STATES.find((m) => m.slug === stateFilter)?.name;

  const changeState = (slug: string) => {
    setStateFilter(slug);
    load();
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set('state', slug);
    else url.searchParams.delete('state');
    window.history.replaceState(null, '', url.toString());
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesStatus =
        statusFilter === 'All' ||
        job.status.toLowerCase() === statusFilter.toLowerCase();

      const q = filterQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.organization.toLowerCase().includes(q) ||
        (job.orgAbbreviation && job.orgAbbreviation.toLowerCase().includes(q)) ||
        job.department.toLowerCase().includes(q) ||
        job.postNames.some((p) => p.toLowerCase().includes(q)) ||
        job.qualifications.some((qual) => qual.toLowerCase().includes(q));

      const matchesState = !stateFilter || jobInState(job, stateFilter);

      return matchesStatus && matchesQuery && matchesState;
    });
  }, [jobs, filterQuery, statusFilter, stateFilter]);

  // The first cards answer the page as it opened; any other choice needs the whole list
  const asOpened = !filterQuery.trim() && statusFilter === 'All' && stateFilter === initialState;
  const needsAll = !asOpened || shown > 24;
  const listCount = ready ? filteredJobs.length : baseCount;

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <div className="shrink-0 z-40 w-full">
        <Header />
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 py-6 w-full space-y-6">
        <Breadcrumbs items={breadcrumbs} />

        {/* Hero Header Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--primary-navy)] via-[var(--primary-navy)] to-slate-800 shadow-sm p-5 sm:p-7 space-y-4">
          <div className="absolute -top-24 -right-16 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {badge ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  {badge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  Latest Notifications
                </span>
              )}

              <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg">
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  <strong>{totalJobs}</strong> Recruitments
                </span>
                <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200/80">
                  <Users className="w-3.5 h-3.5 text-emerald-600" />
                  <strong>{totalVacancies.toLocaleString('en-IN')}</strong> Vacancies
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-blue-100">
                  <ShieldCheck className="w-3.5 h-3.5" /> Official links
                </span>
              </div>
            </div>

            <h1 className="max-w-4xl text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              {title}
            </h1>

            <p className="text-sm text-blue-100 leading-relaxed max-w-3xl">
              {description}
            </p>

            {relatedTaxonomies && relatedTaxonomies.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/15">
                <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider">
                  Explore Related:
                </span>
                {relatedTaxonomies.map((tax) => (
                  <Link
                    key={tax.href}
                    href={normalizePath(tax.href)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 text-white hover:bg-white hover:text-blue-800 border border-white/15 transition-colors"
                  >
                    {tax.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={filterQuery}
              onFocus={load}
              onChange={(e) => {
                setFilterQuery(e.target.value);
                load();
              }}
              placeholder="Search in this list..."
              aria-label="Filter notifications in this category"
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
            {filterQuery && (
              <button
                type="button"
                onClick={() => setFilterQuery('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                aria-label="Clear filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {showStateFilter && (
            <div className="w-full sm:w-56">
              <select
                value={stateFilter}
                onChange={(e) => changeState(e.target.value)}
                aria-label="Filter by State or UT"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
              >
                <option value="">All States &amp; UTs</option>
                {stateOptions.map((st) => (
                  <option key={st.slug} value={st.slug}>
                    {st.name} ({st.count})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end overflow-x-auto">
            <div className="flex items-center gap-1">
              {['All', 'Open', 'Upcoming', 'Closed'].map((status) => {
                const isActive = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(status);
                      load();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-blue-600 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Grid View"
                aria-label="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-blue-600 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="List View"
                aria-label="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {selectedStateName ? `${selectedStateName} Notifications` : 'Tracked Notifications'}{needsAll && !ready ? '' : ` (${listCount})`}
            </h2>
            <Link
              href="/govt-jobs"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group"
            >
              <span>View All Govt Jobs</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {needsAll && !ready ? (
            <ListStatus failed={failed} onRetry={load} />
          ) : filteredJobs.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredJobs.slice(0, shown).map((job) => (
                  <JobCard key={job.id} job={job} compact />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredJobs.slice(0, shown).map((job) => (
                  <JobCardRow key={job.id} job={job} />
                ))}
              </div>
            )
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <p className="font-bold text-slate-800 text-sm">
                {emptyStateMessage ||
                  (selectedStateName
                    ? `No ${statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' '}notifications for ${selectedStateName} right now`
                    : `No notifications match your current filter "${filterQuery || statusFilter}"`)}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {(filterQuery || statusFilter !== 'All' || stateFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterQuery('');
                      setStatusFilter('All');
                      changeState('');
                    }}
                    className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
                <Link
                  href="/govt-jobs"
                  className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition"
                >
                  Browse All Central &amp; State Jobs
                </Link>
              </div>
            </div>
          )}
          {!(needsAll && !ready) && listCount > shown && (
            <ShowMoreJobs
              left={listCount - shown}
              onClick={() => {
                setShown((n) => n + 24);
                load();
              }}
            />
          )}
        </section>

        {/* Unique 1,000+ Word Humanized Guide & FAQs for this Category */}
        <EditorialGuideSection
          guide={editorialGuide.mainHeading === title ? { ...editorialGuide, mainHeading: 'Read this before you apply' } : editorialGuide} />
      </main>

      <Footer />
    </div>
  );
}

function ShowMoreJobs({ left, onClick }: { left: number; onClick: () => void }) {
  return (
    <div className="flex justify-center pt-4">
      <button
        type="button"
        onClick={onClick}
        className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 hover:bg-slate-50"
      >
        Show more jobs ({left} more)
      </button>
    </div>
  );
}
