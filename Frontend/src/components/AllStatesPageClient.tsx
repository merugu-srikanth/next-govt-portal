'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Search,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Briefcase,
  Sparkles,
  Compass,
  Globe,
  X,
  BookOpen
} from 'lucide-react';
import Dropdown from '@/components/app/Dropdown';
import Header from './Header';
import Footer from './Footer';
import Breadcrumbs from './Breadcrumbs';
import JobCardRow from './JobCardRow';
import ListStatus from './ListStatus';
import { useAllJobs } from '@/lib/use-all-jobs';
import EditorialGuideSection, { EditorialGuideData } from './EditorialGuideSection';
import { JobNotification } from '@/types/job';
import { DynamicStateInfo } from '@/types/cms';
import { REGION_FILTERS, STATE_FAQS } from '@/data/states-data';

interface AllStatesPageClientProps {
  /** First jobs of the list; the rest downloads when a state is picked or more are asked for. */
  initialJobs: JobNotification[];
  totalJobs: number;
  totalVacancies: number;
  states?: DynamicStateInfo[];
  editorialGuide?: EditorialGuideData;
}

export default function AllStatesPageClient({
  initialJobs,
  totalJobs,
  totalVacancies,
  states,
  editorialGuide
}: AllStatesPageClientProps) {
  const activeStates = (states || []) as DynamicStateInfo[];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedStateForJobs, setSelectedStateForJobs] = useState<string>('all');
  const [shownJobs, setShownJobs] = useState(20);
  const { jobs: loadedJobs, ready, failed, load } = useAllJobs(initialJobs);
  const waiting = !ready && (selectedStateForJobs !== 'all' || shownJobs > 20);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Filtered States list
  const filteredStates = useMemo(() => {
    return activeStates.filter((st) => {
      const matchesRegion =
        selectedRegion === 'all' || st.region === selectedRegion;

      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.capital.toLowerCase().includes(q) ||
        st.pscName.toLowerCase().includes(q) ||
        st.pscFullName.toLowerCase().includes(q) ||
        st.keyRecruitments.some((r) => r.toLowerCase().includes(q));

      return matchesRegion && matchesQuery;
    });
  }, [activeStates, searchQuery, selectedRegion]);

  // Filtered Jobs based on selectedStateForJobs
  const filteredJobs = useMemo(() => {
    if (selectedStateForJobs === 'all') {
      return loadedJobs;
    }
    const stateLower = selectedStateForJobs.toLowerCase();
    return loadedJobs.filter((j) =>
      j.state.some(
        (s) =>
          s.toLowerCase() === stateLower ||
          s.toLowerCase() === 'all india'
      )
    );
  }, [loadedJobs, selectedStateForJobs]);
  const listCount = ready ? filteredJobs.length : totalJobs;

  const scrollToJobs = (stateName: string) => {
    setSelectedStateForJobs(stateName);
    load();
    const element = document.getElementById('state-jobs-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900 custom-scrollbar">
      {/* Fixed/Sticky Header */}
      <div className="shrink-0 z-40 w-full contents">
        <Header />
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 py-6 w-full space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'State Govt Jobs', href: '/govt-jobs/' },
            { label: 'All 28 States & 8 UTs Directory' }
          ]}
        />

        {/* 1. Hero Banner with Dynamic Glows & Stat Counters */}
        <section className="ga-banner relative overflow-hidden bg-gradient-to-br from-[#0b2545] via-[#1d4ed8] to-[#0b2545] text-white rounded-3xl p-6 sm:p-10 shadow-lg border border-blue-900/50">
          {/* Subtle Background Glows */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-400/15 rounded-full blur-3xl pointer-events-none -z-0" />
          <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          <div className="relative z-10 max-w-4xl space-y-4">
            {/* Top Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-blue-100 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
              <span className="w-2 h-2 rounded-full bg-rose-500 -ml-3.5" />
              <span>🇮🇳 PAN-INDIA DIRECTORY • ALL 28 STATES &amp; 8 UNION TERRITORIES</span>
            </div>

            {/* Headline */}
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              State Government Jobs &amp; PSC Recruitments 2026
            </h1>

            {/* Subtitle */}
            <p className="text-xs sm:text-base text-blue-100/90 leading-relaxed font-normal max-w-3xl">
              Explore authentic, official recruitment notifications published across every Indian State Public Service Commission (TSPSC, APPSC, MPSC, UPPSC, KPSC, BPSC, etc.), State Police Recruitment Boards, High Courts, Education Departments, and Central vacancies.
            </p>

            {/* 4 Interactive KPI Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 pt-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-center">
                <span className="block text-xl sm:text-3xl font-black text-amber-300">28</span>
                <span className="text-[11px] sm:text-xs font-semibold text-blue-100">Indian States</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-center">
                <span className="block text-xl sm:text-3xl font-black text-emerald-300">8</span>
                <span className="text-[11px] sm:text-xs font-semibold text-blue-100">Union Territories</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-center">
                <span className="block text-xl sm:text-3xl font-black text-rose-300">
                  {totalVacancies.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-blue-100">Indexed Vacancies</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-center">
                <span className="block text-xl sm:text-3xl font-black text-sky-300">36+</span>
                <span className="text-[11px] sm:text-xs font-semibold text-blue-100">Official PSC Portals</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Search & Regional Zone Filter Bar */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search state, capital, or PSC (e.g. Telangana, BPSC, UPPSC)..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Matches Count & Quick Jump */}
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 w-full md:w-auto justify-between md:justify-end">
              <span>
                Showing <strong className="text-blue-700 font-extrabold">{filteredStates.length}</strong> of 36 States &amp; UTs
              </span>
              <a
                href="#state-jobs-section"
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold hover:underline"
              >
                <span>Jump to Jobs Feed</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Region Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {REGION_FILTERS.map((reg) => {
              const isActive = selectedRegion === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegion(reg.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs scale-102 ring-2 ring-blue-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  <span>{reg.icon}</span>
                  <span>{reg.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {reg.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. The 28 States & 8 UTs Interactive Cards Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" />
              <span>Explore State Government Job Opportunities</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              Click any state card to view dedicated portal or filter jobs
            </span>
          </div>

          {filteredStates.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <p className="text-slate-600 text-sm">
                No states or territories found matching &ldquo;<strong>{searchQuery}</strong>&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedRegion('all');
                }}
                className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {filteredStates.map((st) => (
                <div
                  key={st.slug}
                  className="ga-state-card bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 p-4 shadow-2xs hover:shadow-md transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between group space-y-3"
                >
                  {/* Card Top: Pin + State Name + Capital + Highlight Badge */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-10 h-10 rounded-xl ${st.bgColor} ${st.color} border ${st.borderColor} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                        >
                          <MapPin className="w-5 h-5 fill-current/20" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug group-hover:text-blue-600 transition-colors">
                              {st.name}
                            </h3>
                            {st.isUnionTerritory && (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                                UT
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Capital: {st.capital} • {st.region} Zone
                          </p>
                        </div>
                      </div>

                      {st.highlightBadge && (
                        <span
                          className={`text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 uppercase tracking-wide shadow-2xs ${st.highlightColor}`}
                        >
                          {st.highlightBadge}
                        </span>
                      )}
                    </div>

                    {/* PSC Information */}
                    <div className="mt-3 p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <div className="truncate pr-1">
                        <span className="font-bold text-slate-800">{st.pscName}</span>
                        <span className="text-slate-400 text-[10px] block truncate">
                          {st.pscFullName}
                        </span>
                      </div>
                      <a
                        href={st.pscWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-slate-400 hover:text-blue-600 hover:bg-white rounded-md transition shrink-0"
                        title={`Visit Official ${st.pscName} Portal`}
                        aria-label={`Visit official ${st.pscName} website`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {/* Key Popular Recruitments */}
                    <div className="mt-2.5 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Key Recruitments:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {st.keyRecruitments.slice(0, 3).map((rec, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                          >
                            {rec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom: Stats + Action Buttons */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                        <strong className="text-slate-900">{st.activeJobsCount}</strong> {st.activeJobsCount === 1 ? 'Recruitment' : 'Recruitments'}
                      </span>
                      {st.totalVacancies !== '0' && (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {st.totalVacancies} {st.totalVacancies === '1' ? 'Vacancy' : 'Vacancies'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <Link
                        href={`/jobs-by-state/${st.slug}`}
                        className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition text-center flex items-center justify-center gap-1"
                      >
                        <span>View Jobs</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => scrollToJobs(st.name)}
                        className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition text-center flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Preview Below</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Live Real-Time Jobs Board (Embedded Feed) */}
        <section
          id="state-jobs-section"
          className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Live Job Openings {selectedStateForJobs !== 'all' ? `in ${selectedStateForJobs}` : 'Across All States'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Verified recruitment notifications with authentic departmental links &amp; application forms
              </p>
            </div>

            {/* State Quick Switcher Filter */}
            <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500 shrink-0">
                Filter State:
              </span>
              <Dropdown
                id="state-filter-select"
                label="Filter by state"
                value={selectedStateForJobs}
                onChange={(name) => {
                  setSelectedStateForJobs(name);
                  load();
                }}
                className="min-w-0 flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                options={[
                  { value: 'all', label: `All States & Central Jobs (${totalJobs})` },
                  ...activeStates.map((s) => ({ value: s.name, label: `${s.name} (${s.activeJobsCount} ${s.activeJobsCount === 1 ? 'Job' : 'Jobs'})` }))
                ]}
              />

              {selectedStateForJobs !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedStateForJobs('all')}
                  className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Jobs List */}
          <div className="space-y-2.5">
            {waiting ? (
              <ListStatus failed={failed} onRetry={load} />
            ) : filteredJobs.length === 0 ? (
              <div className="p-8 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-100">
                <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  No exclusive departmental notifications found for {selectedStateForJobs}.
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Candidates from {selectedStateForJobs} are still eligible to apply for All-India central vacancies like UPSC, SSC, Railways, and Banking.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedStateForJobs('all')}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition cursor-pointer"
                >
                  Show All India Vacancies
                </button>
              </div>
            ) : (
              <>
                {filteredJobs.slice(0, shownJobs).map((job) => (
                  <JobCardRow key={job.id} job={job} />
                ))}
                {listCount > shownJobs && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShownJobs((n) => n + 20);
                        load();
                      }}
                      className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 hover:bg-slate-50"
                    >
                      Show more jobs ({listCount - shownJobs} more)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* 5. Official State PSCs Master Directory Table */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Official State PSC &amp; Recruitment Boards Directory
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Direct official portal URLs for applying and tracking recruitment calendars
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 hidden sm:inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Verified Gov Links
            </span>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                  <th className="py-2.5 px-3">State / UT</th>
                  <th className="py-2.5 px-3">Commission Name</th>
                  <th className="py-2.5 px-3">Key Flagship Examinations</th>
                  <th className="py-2.5 px-3">Zone</th>
                  <th className="py-2.5 px-3 text-right">Official Website</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {activeStates.slice(0, 16).map((s) => (
                  <tr key={s.slug} className="hover:bg-blue-50/40 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <Link
                        href={`/jobs-by-state/${s.slug}`}
                        className="hover:text-blue-600 transition"
                      >
                        {s.name}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/60">
                        {s.pscName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 truncate max-w-xs">
                      {s.keyRecruitments.join(', ')}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 font-semibold">{s.region}</td>
                    <td className="py-2.5 px-3 text-right">
                      <a
                        href={s.pscWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        <span>Visit Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. Strategic Educational Guidance: Domicile, Non-Local Rules & Quotas */}
        <section className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
              Candidate Guidance &amp; Regulations
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              State Domicile Rules &amp; Non-Local Candidate Quotas Explained
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Understanding state-wise recruitment quotas can multiply your career opportunities. Here is the legal breakdown of state public service rules:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2">
              <div className="p-2 w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-bold">
                85%
              </div>
              <h3 className="font-bold text-white text-sm">Local Domicile Quota</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Most states reserve between 80% to 95% of state cadre posts for resident candidates who completed 4–7 consecutive years of schooling in the state.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2">
              <div className="p-2 w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                15%
              </div>
              <h3 className="font-bold text-white text-sm">Open / General Quota</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Candidates from other states are legally eligible to compete for the unreserved 5%–15% open merit seats in exams like UPPSC, BPSC, and MPSC.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2">
              <div className="p-2 w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-white text-sm">Language Papers</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Non-Hindi states mandate regional language proficiency at 10th standard (e.g. Kannada in KPSC, Marathi in MPSC, Telugu in TSPSC/APPSC).
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2">
              <div className="p-2 w-8 h-8 rounded-lg bg-purple-500 text-white flex items-center justify-center font-bold">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-white text-sm">Reservation Status</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Caste reservation (SC/ST/OBC) is strictly state-specific. Outside your home state, applicants are treated under General (UR) category.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Interactive Animated FAQ Accordion */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Frequently Asked Questions – State Government Jobs</span>
            </h2>
            <p className="text-xs text-slate-500">
              Clear answers to the most common queries from state government career aspirants
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {STATE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 bg-slate-50/60 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <span className="font-bold text-slate-900 text-xs sm:text-sm leading-snug">
                      {faq.q}
                    </span>
                    <div className="p-1 rounded-full bg-white shadow-2xs shrink-0 text-slate-600">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 py-3.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed bg-white border-t border-slate-100 animate-slide-up">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {editorialGuide && <EditorialGuideSection guide={editorialGuide} includeFaqs={false} />}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
