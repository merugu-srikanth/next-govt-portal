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
import { ArrowRight, ChevronRight, SearchX, ChevronDown } from 'lucide-react';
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
import { departmentIcon, ICONS, qualificationIcon } from '@/lib/portal-icons';
import SearchHero from './app/SearchHero';
import Dropdown from './app/Dropdown';
import { SectionTitle, Tiles, Tile } from './app/Tiles';
import OrgTile from './app/OrgTile';

/** Newest released admit cards, results… for the "Latest updates" tabs. */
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
  { label: 'Railways', icon: 'Railway', href: '/jobs-by-department/railway' },
  { label: 'Banking', icon: 'Bank', href: '/jobs-by-department/bank' },
  { label: 'Police', icon: 'Police', href: '/jobs-by-department/defencepolice' },
  { label: 'SSC', icon: 'SSC', href: '/jobs-by-department/ssc' }
];

const stateChoices = MAP_STATES.map((s) => ({ value: s.name, label: s.name })).sort((a, b) => a.label.localeCompare(b.label));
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

  const pickFilter = (id: string, jump = false) => {
    const f = JOB_FILTERS.find((x) => x.id === id) ?? JOB_FILTERS[0];
    setExamTab(null);
    setActiveTab(f.id);
    setSelectedState(f.state);
    if (f.id === 'latest') setShowAllJobs(false);
    else load();
    if (jump) document.getElementById('updates')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const pickState = (st: string) => {
    if (st) load();
    setExamTab(null);
    setSelectedState(st);
    setActiveTab(st === 'Telangana' ? 'telangana' : st === 'Andhra Pradesh' ? 'andhra' : st ? '' : 'latest');
  };
  const hasTrending = trendingJobs.length >= 3;
  const browse: Tile[] = [
    { label: 'Central jobs', image: ICONS.central, href: '/jobs-by-department' },
    { label: 'State jobs', image: ICONS.state, href: '/jobs-by-state' },
    { label: 'Walk-in jobs', image: ICONS.walkIn, href: '/walk-in-jobs', hint: jobsHint(taxonomies?.programs?.walkIn) },
    { label: 'Internships', image: ICONS.internship, href: '/internships', hint: jobsHint(taxonomies?.programs?.internships) },
    { label: 'Apprenticeships', image: ICONS.apprentice, href: '/apprenticeships', hint: jobsHint(taxonomies?.programs?.apprenticeships) },
    { label: 'Closing soon', image: ICONS.closing, onClick: () => pickFilter('closing-soon', true) },
    { label: 'Upcoming', image: ICONS.upcoming, onClick: () => pickFilter('upcoming', true) },
    hasTrending
      ? { label: 'Trending', image: ICONS.trending, onClick: () => document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
      : { label: 'All jobs', image: ICONS.all, href: '/govt-jobs' }
  ];
  const qualTiles: Tile[] = qualificationItems(taxonomies).slice(0, 8).map((q) => ({ label: q.label, image: qualificationIcon(q.label), href: `/jobs-by-qualification/${q.slug}`, hint: jobsHint(q.count) }));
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

      <SearchHero onClosingSoon={() => pickFilter('closing-soon', true)} />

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

      {/* Two columns on wide screens; portal-ui.css sets the order of the sections */}
      <div className="ga-body w-full mx-auto flex-1">
        <main className="ga-home">
          <section className="ga-a-cats" aria-label="Explore categories">
            <SectionTitle href="/jobs-by-department" label="View all categories">Explore categories</SectionTitle>
            <div className="ga-cats">
              {CATEGORIES.map((c) => (
                <Link key={c.href} href={c.href} prefetch={false} className="ga-cat">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={departmentIcon(c.icon)} alt="" width={82} height={82} loading="lazy" decoding="async" />
                  {c.label}
                </Link>
              ))}
            </div>
          </section>

          <Link href="/job-alerts" className="ga-alert ga-a-alert">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICONS.alerts} alt="" width={52} height={52} loading="lazy" decoding="async" className="ga-3d" />
            <span>
              <b>Free job alerts</b>
              <small>Choose your state and qualification</small>
            </span>
            <strong>Set up</strong>
          </Link>

          <section className="ga-a-browse" aria-label="Browse jobs">
            <SectionTitle href="/govt-jobs" label="View all jobs">Browse jobs</SectionTitle>
            <Tiles items={browse} />
          </section>

          {qualTiles.length > 0 && (
            <section className="ga-a-quals" aria-label="Jobs by qualification">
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

          <section className="ga-a-states">
            <BrowseByState byState={stats.byState} allIndia={stats.allIndia} />
          </section>

          {hasTrending && (
            <div id="trending" className="ga-a-trending">
              <TrendingJobs jobs={trendingJobs} />
            </div>
          )}

          <div id="updates" className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3 ga-a-latest">
            <div>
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
                  <Dropdown
                    label="Filter by state"
                    value={selectedState}
                    onChange={pickState}
                    className="ga-pill-dd"
                    options={[{ value: '', label: 'Any state' }, ...stateChoices]}
                  />
                </div>
              )}
            </div>
            {exam && (
              <div className="ga-list" key={exam.kind}>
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
            <div className={`space-y-3 ${examTab ? 'hidden' : ''}`}>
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

          <div className="ga-a-side">
            <RightSidebar />
            <div className="max-lg:hidden ga-a-left">
              <LeftSidebar />
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
