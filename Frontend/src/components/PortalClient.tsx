'use client';

import React, { useState, useMemo } from 'react';
import { JobNotification } from '@/types/job';
import Header from './Header';
import LeftSidebar from './LeftSidebar';
import RightSidebar from './RightSidebar';
import DashboardHero from './DashboardHero';
import BrowseByState from './BrowseByState';
import JobCardRow from './JobCardRow';
import BottomStatsBar from './BottomStatsBar';
import Footer from './Footer';
import EditorialGuideSection, { EditorialGuideData } from './EditorialGuideSection';
import Link from 'next/link';
import { Briefcase, ArrowRight, SearchX, ChevronDown } from 'lucide-react';
import { toIsoDate } from '@/lib/site-config';
import { useTodayEpochMs } from '@/lib/use-today';
import { useSiteSettings } from './SiteSettingsProvider';
import TrendingJobs from './TrendingJobs';
import ListStatus from './ListStatus';
import { useAllJobs } from '@/lib/use-all-jobs';
import type { HomeStats } from '@/lib/card-job';

interface PortalClientProps {
  /** The newest jobs only; the full list downloads when a tab, state or search needs it. */
  initialJobs: JobNotification[];
  stats: HomeStats;
  trendingJobs?: JobNotification[];
  editorialGuide: EditorialGuideData;
  totalStatesCount?: number;
}

export default function PortalClient({
  initialJobs,
  stats,
  trendingJobs = [],
  editorialGuide,
  totalStatesCount = 36
}: PortalClientProps) {
  const { settings } = useSiteSettings();
  const { theme } = settings;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('latest');
  const [selectedState, setSelectedState] = useState<string>('');
  const [showAllJobs, setShowAllJobs] = useState<boolean>(false);
  const nowMs = useTodayEpochMs();
  const { jobs: loadedJobs, ready, failed, load } = useAllJobs(initialJobs);

  const tickerJobs = useMemo(() => initialJobs.slice(0, 4), [initialJobs]);

  const filteredJobs = useMemo(() => {
    return loadedJobs.filter((job) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = job.title.toLowerCase().includes(query);
        const matchesOrg = job.organization.toLowerCase().includes(query);
        const matchesDept = job.department.toLowerCase().includes(query);
        const matchesState = job.state.some((s) => s.toLowerCase().includes(query));
        const matchesPost = job.postNames.some((p) => p.toLowerCase().includes(query));
        const matchesQual = job.qualifications.some((q) => q.toLowerCase().includes(query));
        if (!matchesTitle && !matchesOrg && !matchesDept && !matchesState && !matchesPost && !matchesQual) {
          return false;
        }
      }

      if (selectedState && activeTab !== 'latest') {
        const hasState = job.state.some(
          (s) => s.toLowerCase() === selectedState.toLowerCase() || s.toLowerCase() === 'all india'
        );
        if (!hasState) return false;
      }

      if (activeTab === 'telangana') {
        if (!job.state.includes('Telangana')) return false;
      } else if (activeTab === 'andhra') {
        if (!job.state.includes('Andhra Pradesh')) return false;
      } else if (activeTab === 'central') {
        if (
          job.orgType !== 'Central Govt' &&
          job.department !== 'Railway' &&
          job.department !== 'UPSC' &&
          job.department !== 'SSC'
        ) {
          return false;
        }
      } else if (activeTab === 'closing-soon') {
        if (nowMs === null) return true;
        const iso = toIsoDate(job.lastDateToApply);
        if (!iso) return false;
        const diff = Math.ceil(
          (new Date(`${iso}T23:59:59+05:30`).getTime() - nowMs) / (1000 * 60 * 60 * 24)
        );
        if (diff > 45 || diff < 0) return false;
      } else if (activeTab === 'upcoming') {
        if (job.isNew !== true && job.status !== 'Upcoming') return false;
      }

      return true;
    });
  }, [loadedJobs, searchQuery, selectedState, activeTab, nowMs]);

  const displayedJobs = useMemo(() => {
    if (activeTab === 'latest' && !searchQuery.trim() && !showAllJobs) {
      return filteredJobs.slice(0, 6);
    }
    return filteredJobs;
  }, [filteredJobs, activeTab, searchQuery, showAllJobs]);

  const asOpened = activeTab === 'latest' && !searchQuery.trim() && !showAllJobs;
  const waiting = !asOpened && !ready;
  // Hundreds of rows at once freeze a phone: 30 first, then 30 more per tap
  const viewKey = `${activeTab}|${selectedState}|${searchQuery}|${showAllJobs}`;
  const [more, setMore] = useState({ key: '', rows: 30 });
  const rows = more.key === viewKey ? more.rows : 30;

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{ backgroundColor: theme.pageBg || '#f4f7fb', color: theme.textPrimary || '#0f172a' }}
    >
      <div className="sticky top-0 z-40 w-full bg-white shadow-2xs">
        <Header
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim()) load();
          }}
          onSearchSubmit={() => {}}
        />
      </div>

      {/* Live Alerts Ticker with Dynamic Theme Colors */}
      <div
        className="text-white text-xs py-1.5 px-4 shadow-2xs shrink-0 border-b border-blue-900/40"
        style={{
          background: `linear-gradient(90deg, ${theme.tickerBgStart || '#0b2545'}, ${
            theme.tickerBgEnd || '#1d4ed8'
          }, ${theme.tickerBgStart || '#0b2545'})`
        }}
      >
        <div className="max-w-[1440px] mx-auto flex items-center gap-3">
          {/* The label stays in place; the headlines scroll past it. */}
          <div className="flex items-center gap-1.5 bg-rose-600 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 shadow-xs relative z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>LATEST</span>
          </div>
          <div className="ticker-viewport flex-1 min-w-0 overflow-hidden">
            <div
              className="ticker-track flex w-max items-center text-[11px] sm:text-xs font-medium text-blue-50 whitespace-nowrap"
              style={{ animationDuration: `${Math.max(20, tickerJobs.length * 7)}s` }}
            >
              {[0, 1].map((copy) => (
                <div key={copy} className="flex items-center gap-6 pr-6" aria-hidden={copy === 1 ? true : undefined}>
                  {tickerJobs.map((job) => (
                    <Link
                      key={`${copy}-${job.id}`}
                      href={`/jobs/${job.slug}`}
                      tabIndex={copy === 1 ? -1 : undefined}
                      className="hover:text-amber-300 transition flex items-center gap-1"
                    >
                      <span className="text-amber-300 font-bold">•</span>
                      <span>
                        {job.title} ({job.totalVacancies.toLocaleString('en-IN')} Posts)
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main 3-Column Dashboard Body */}
      <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 py-3 sm:py-4 flex flex-col xl:flex-row gap-3 sm:gap-4 items-start flex-1">
        <aside className="hidden xl:block w-56 shrink-0 sticky top-[92px] max-h-[calc(100vh-105px)] overflow-y-auto custom-scrollbar pr-1">
          <LeftSidebar />
        </aside>

        <main className="w-full flex-1 min-w-0 space-y-4">
          <DashboardHero
            totalJobs={stats.totalJobs}
            totalVacancies={stats.totalVacancies}
            totalStates={totalStatesCount}
            byState={stats.byState}
            allIndia={stats.allIndia}
          />

          <BrowseByState
            selectedState={selectedState}
            byState={stats.byState}
            allIndia={stats.allIndia}
            onSelectState={(st) => {
              if (st) load();
              if (st === 'Telangana') {
                setActiveTab('telangana');
                setSelectedState('Telangana');
              } else if (st === 'Andhra Pradesh') {
                setActiveTab('andhra');
                setSelectedState('Andhra Pradesh');
              } else {
                setSelectedState(st);
                setActiveTab(st ? '' : 'latest');
              }
            }}
          />

          <TrendingJobs jobs={trendingJobs} />

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('latest');
                    setSelectedState('');
                    setShowAllJobs(false);
                  }}
                  className={`flex items-center gap-1.5 pb-2 -mb-2.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'latest'
                      ? 'text-[#0070f3] border-b-2 border-[#0070f3]'
                      : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#0070f3]" />
                  <span>Latest Jobs</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    load();
                    setActiveTab('telangana');
                    setSelectedState('Telangana');
                  }}
                  className={`pb-2 -mb-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'telangana'
                      ? 'text-[#0070f3] font-bold border-b-2 border-[#0070f3]'
                      : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                  }`}
                >
                  Telangana Jobs
                </button>

                <button
                  type="button"
                  onClick={() => {
                    load();
                    setActiveTab('andhra');
                    setSelectedState('Andhra Pradesh');
                  }}
                  className={`pb-2 -mb-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'andhra'
                      ? 'text-[#0070f3] font-bold border-b-2 border-[#0070f3]'
                      : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                  }`}
                >
                  Andhra Pradesh Jobs
                </button>

                <button
                  type="button"
                  onClick={() => {
                    load();
                    setActiveTab('central');
                    setSelectedState('');
                  }}
                  className={`pb-2 -mb-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'central'
                      ? 'text-[#0070f3] font-bold border-b-2 border-[#0070f3]'
                      : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                  }`}
                >
                  Central Govt
                </button>

                <button
                  type="button"
                  onClick={() => {
                    load();
                    setActiveTab('upcoming');
                    setSelectedState('');
                  }}
                  className={`pb-2 -mb-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'upcoming'
                      ? 'text-[#0070f3] font-bold border-b-2 border-[#0070f3]'
                      : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                  }`}
                >
                  New &amp; Upcoming
                </button>

                <button
                  type="button"
                  onClick={() => {
                    load();
                    setActiveTab('closing-soon');
                    setSelectedState('');
                  }}
                  className={`pb-2 -mb-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'closing-soon'
                      ? 'text-[#0070f3] font-bold border-b-2 border-[#0070f3]'
                      : 'text-slate-600 hover:text-slate-900 border-b-2 border-transparent'
                  }`}
                >
                  Closing Soon
                </button>
              </div>

              <Link
                href="/govt-jobs"
                className="text-xs font-bold text-[#0070f3] hover:text-blue-800 flex items-center gap-1 shrink-0 ml-2"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {waiting ? (
              <ListStatus failed={failed} onRetry={load} />
            ) : displayedJobs.length > 0 ? (
              <div className="space-y-2">
                {displayedJobs.slice(0, rows).map((job) => (
                  <JobCardRow key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center space-y-3">
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <SearchX className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-800 text-xs sm:text-sm">
                  No matching recruitments found
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('latest');
                    setSelectedState('');
                  }}
                  className="text-xs font-bold text-[#0070f3] hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}

            {!waiting && displayedJobs.length > rows && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => setMore({ key: viewKey, rows: rows + 30 })}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0070f3] py-1 px-3 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                >
                  <span>Show more ({displayedJobs.length - rows} more)</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeTab === 'latest' && !searchQuery.trim() && !showAllJobs && stats.totalJobs > 6 && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setShowAllJobs(true);
                    load();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0070f3] py-1 px-3 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                >
                  <span>View More Recruitments ({stats.totalJobs - 6} more)</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <BottomStatsBar
            totalJobs={stats.totalJobs}
            totalDepartments={stats.totalDepartments || 10}
          />

          {/* 1,000+ Word Humanized SEO / AEO / GEO Career Guide */}
          <EditorialGuideSection guide={editorialGuide} />

          <div className="xl:hidden w-full pt-2">
            <RightSidebar />
          </div>
        </main>

        <aside className="hidden xl:block w-80 shrink-0 sticky top-[92px] max-h-[calc(100vh-105px)] overflow-y-auto custom-scrollbar pl-1">
          <RightSidebar />
        </aside>
      </div>

      <Footer />
    </div>
  );
}
