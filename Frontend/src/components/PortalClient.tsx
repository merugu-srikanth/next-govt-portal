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
import { AlarmClock, Briefcase, ArrowRight, BellRing, CalendarDays, ChevronRight, GraduationCap, Landmark, MapPin, MapPinned, School, SearchX, ChevronDown, TrendingUp, Users, Wrench } from 'lucide-react';
import { toIsoDate } from '@/lib/site-config';
import { useTodayEpochMs } from '@/lib/use-today';
import { useSiteSettings } from './SiteSettingsProvider';
import TrendingJobs from './TrendingJobs';
import ListStatus from './ListStatus';
import { useAllJobs } from '@/lib/use-all-jobs';
import type { HomeStats } from '@/lib/card-job';
import { MAP_STATES } from '@/lib/india-states';
import { qualificationItems } from '@/lib/browse-links';
import { formatDate } from '@/lib/job-format';
import SearchHero from './app/SearchHero';
import { SectionTitle, Tiles, Tile } from './app/Tiles';
import OrgTile from './app/OrgTile';

/** Newest released admit cards, results… for the phone and tablet "Latest updates" tabs. */
export interface ExamRow {
  slug: string;
  title: string;
  organization: string;
  department: string;
  date?: string;
}
export type ExamRows = Record<'admitCard' | 'result' | 'answerKey' | 'syllabus', ExamRow[]>;

const EXAM_TABS: { kind: keyof ExamRows; label: string; href: string }[] = [
  { kind: 'admitCard', label: 'Admit cards', href: '/admit-cards' },
  { kind: 'result', label: 'Results', href: '/results' },
  { kind: 'answerKey', label: 'Answer keys', href: '/answer-keys' },
  { kind: 'syllabus', label: 'Syllabus', href: '/syllabus' }
];

const JOB_FILTERS = [
  { id: 'latest', label: 'Latest', state: '' },
  { id: 'closing-soon', label: 'Closing soon', state: '' },
  { id: 'upcoming', label: 'New & upcoming', state: '' },
  { id: 'central', label: 'Central govt', state: '' },
  { id: 'telangana', label: 'Telangana', state: 'Telangana' },
  { id: 'andhra', label: 'Andhra Pradesh', state: 'Andhra Pradesh' }
];

const CATEGORIES = [
  { label: 'Railways', image: 'railways', href: '/jobs-by-department/railway' },
  { label: 'Banking', image: 'banking', href: '/jobs-by-department/bank' },
  { label: 'Police', image: 'police', href: '/jobs-by-department/defencepolice' },
  { label: 'SSC', image: 'ssc', href: '/jobs-by-department/ssc' }
];

const HOME_STATES = ['telangana', 'andhra-pradesh', 'maharashtra', 'karnataka', 'tamil-nadu', 'uttar-pradesh', 'bihar', 'delhi'];
const jobsHint = (n?: number) => (n ? `${n} job${n === 1 ? '' : 's'}` : undefined);

interface PortalClientProps {
  /** The newest jobs only; the full list downloads when a tab, state or search needs it. */
  initialJobs: JobNotification[];
  stats: HomeStats;
  trendingJobs?: JobNotification[];
  examRows: ExamRows;
  editorialGuide: EditorialGuideData;
  totalStatesCount?: number;
}

export default function PortalClient({
  initialJobs,
  stats,
  trendingJobs = [],
  examRows,
  editorialGuide,
  totalStatesCount = 36
}: PortalClientProps) {
  const { settings, taxonomies } = useSiteSettings();
  const { theme } = settings;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('latest');
  const [selectedState, setSelectedState] = useState<string>('');
  const [showAllJobs, setShowAllJobs] = useState<boolean>(false);
  const [examTab, setExamTab] = useState<keyof ExamRows | null>(null);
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

  /** Phone and tablet filters use the same tabs as the desktop list. */
  const pickFilter = (id: string, jump = false) => {
    const f = JOB_FILTERS.find((x) => x.id === id) ?? JOB_FILTERS[0];
    setExamTab(null);
    setActiveTab(f.id);
    setSelectedState(f.state);
    if (f.id === 'latest') setShowAllJobs(false);
    else load();
    if (jump) document.getElementById('updates')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const hasTrending = trendingJobs.length >= 3;
  const browse: Tile[] = [
    { label: 'Central jobs', icon: Landmark, href: '/jobs-by-department' },
    { label: 'State jobs', icon: MapPinned, href: '/jobs-by-state' },
    { label: 'Walk-in jobs', icon: Users, href: '/walk-in-jobs', hint: jobsHint(taxonomies?.programs?.walkIn) },
    { label: 'Internships', icon: School, href: '/internships', hint: jobsHint(taxonomies?.programs?.internships) },
    { label: 'Apprenticeships', icon: Wrench, href: '/apprenticeships', hint: jobsHint(taxonomies?.programs?.apprenticeships) },
    { label: 'Closing soon', icon: AlarmClock, onClick: () => pickFilter('closing-soon', true) },
    { label: 'Upcoming', icon: CalendarDays, onClick: () => pickFilter('upcoming', true) },
    hasTrending
      ? { label: 'Trending', icon: TrendingUp, onClick: () => document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
      : { label: 'All jobs', icon: Briefcase, href: '/govt-jobs' }
  ];
  const stateTiles: Tile[] = HOME_STATES.map((slug) => ({
    label: MAP_STATES.find((m) => m.slug === slug)?.name ?? slug,
    icon: MapPin,
    href: `/jobs-by-state/${slug}`,
    hint: stats.byState[slug] ? `${stats.byState[slug]} State + ${stats.allIndia} Central` : `${stats.allIndia} All-India`
  }));
  const qualTiles: Tile[] = qualificationItems(taxonomies).slice(0, 8).map((q) => ({ label: q.label, icon: GraduationCap, href: `/jobs-by-qualification/${q.slug}`, hint: jobsHint(q.count) }));
  const exam = EXAM_TABS.find((t) => t.kind === examTab);

  return (
    <div
      className="min-h-screen w-full flex flex-col ga-page"
      style={{ backgroundColor: theme.pageBg || '#f4f7fb', color: theme.textPrimary || '#0f172a' }}
    >
      <div className="sticky top-0 z-40 w-full bg-white shadow-2xs">
        <Header
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setExamTab(null);
            if (q.trim()) load();
          }}
          onSearchSubmit={() => {}}
        />
      </div>

      <div className="lg:hidden">
        <SearchHero />
      </div>

      {/* Live Alerts Ticker with Dynamic Theme Colors */}
      <div
        className="ga-ticker text-white text-xs py-1.5 px-4 shadow-2xs shrink-0 border-b border-blue-900/40"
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

        <main className="w-full flex-1 min-w-0 space-y-4 ga-home">
          <section className="lg:hidden ga-a-cats" aria-label="Explore categories">
            <SectionTitle href="/jobs-by-department" label="View all categories">Explore categories</SectionTitle>
            <div className="ga-cats">
              {CATEGORIES.map((c) => (
                <Link key={c.href} href={c.href} prefetch={false} className="ga-cat">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/app/cat-${c.image}.webp`} alt="" width={178} height={163} loading="lazy" decoding="async" />
                  {c.label}
                </Link>
              ))}
            </div>
          </section>

          <Link href="/job-alerts" className="lg:hidden ga-alert ga-a-alert">
            <BellRing aria-hidden />
            <span>
              <b>Free job alerts</b>
              <small>Choose your state and qualification</small>
            </span>
            <strong>Set up</strong>
          </Link>

          <section className="lg:hidden ga-a-browse" aria-label="Browse jobs">
            <SectionTitle href="/govt-jobs" label="View all jobs">Browse jobs</SectionTitle>
            <Tiles items={browse} />
          </section>

          <section className="lg:hidden ga-a-states" aria-label="Jobs by state">
            <SectionTitle href="/jobs-by-state" label="View All 28 States">Browse Jobs by State</SectionTitle>
            <p className="ga-sub">State Government Notifications &amp; Regional PSC Guides</p>
            <Tiles items={stateTiles} wide />
          </section>

          {qualTiles.length > 0 && (
            <section className="lg:hidden ga-a-quals" aria-label="Jobs by qualification">
              <SectionTitle href="/jobs-by-qualification" label="View all qualifications">By qualification</SectionTitle>
              <Tiles items={qualTiles} wide />
            </section>
          )}

          <div className="ga-a-about">
          <DashboardHero
            totalJobs={stats.totalJobs}
            totalVacancies={stats.totalVacancies}
            totalStates={totalStatesCount}
            byState={stats.byState}
            allIndia={stats.allIndia}
          />
          </div>

          <div className="max-lg:hidden">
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

          </div>

          {hasTrending && (
            <div id="trending" className="ga-a-trending">
              <TrendingJobs jobs={trendingJobs} />
            </div>
          )}

          <div id="updates" className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3 ga-a-latest">
            <div className="lg:hidden">
              <SectionTitle href={exam?.href ?? '/govt-jobs'} label={exam ? `View all ${exam.label.toLowerCase()}` : 'View all jobs'}>Latest updates</SectionTitle>
              <div role="group" aria-label="Kind of update" className="ga-tabs">
                <button type="button" aria-pressed={!examTab} onClick={() => setExamTab(null)}>Jobs</button>
                {EXAM_TABS.map((t) => (
                  <button key={t.kind} type="button" aria-pressed={examTab === t.kind} onClick={() => setExamTab(t.kind)}>{t.label}</button>
                ))}
              </div>
              {!examTab && (
                <div role="group" aria-label="Filter jobs" className="ga-pills">
                  {JOB_FILTERS.map((f) => (
                    <button key={f.id} type="button" aria-pressed={activeTab === f.id} onClick={() => pickFilter(f.id)}>{f.label}</button>
                  ))}
                </div>
              )}
            </div>
            {exam && (
              <div className="lg:hidden ga-list" key={exam.kind}>
                {examRows[exam.kind].map((r) => (
                  <Link key={r.slug} href={`/jobs/${r.slug}`} prefetch={false} className="ga-item">
                    <OrgTile department={r.department} />
                    <span className="ga-info">
                      <b>{r.title}</b>
                      <small>{r.date ? `Released ${formatDate(r.date)}` : r.organization}</small>
                    </span>
                    <ChevronRight className="ga-chevron" aria-hidden />
                  </Link>
                ))}
                {examRows[exam.kind].length === 0 && <p className="ga-empty">No {exam.label.toLowerCase()} are out yet for the jobs we follow.</p>}
                <Link href={exam.href} className="ga-wide">See all {exam.label.toLowerCase()} <ArrowRight aria-hidden /></Link>
              </div>
            )}
            <div className="max-lg:hidden flex items-center justify-between border-b border-slate-100 pb-2.5">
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

            <div className={`space-y-3 ${examTab ? 'max-lg:hidden' : ''}`}>
            {waiting ? (
              <ListStatus failed={failed} onRetry={load} />
            ) : displayedJobs.length > 0 ? (
              <div className="space-y-2 ga-list" key={`${activeTab}${selectedState}`}>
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
          </div>

          <div className="ga-a-stats">
          <BottomStatsBar
            totalJobs={stats.totalJobs}
            totalDepartments={stats.totalDepartments || 10}
          />
          </div>

          {/* 1,000+ Word Humanized SEO / AEO / GEO Career Guide */}
          <div className="ga-a-guide">
          <EditorialGuideSection guide={editorialGuide} />
          </div>

          <div className="xl:hidden w-full pt-2 ga-a-side">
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
