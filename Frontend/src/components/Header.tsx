'use client';

import { startPageLoad } from '@/components/skeletons/page-load';
import { withProgramLinks } from '@/lib/programs';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Bell, Home, Briefcase, Building, Building2, ArrowRight, X, Sparkles, Menu, MapPin, Train, Landmark, ShieldCheck, FileText, BellRing, GraduationCap, Wrench } from 'lucide-react';
import Emblem from './Emblem';
import { useSiteSettings } from './SiteSettingsProvider';
import { normalizePath } from '@/lib/site-config';
import { MENU_EVENT } from './app/BottomNav';
import DesktopNav from './app/DesktopNav';
import { InstallMenuItem } from './app/InstallApp';
import { useAutoHideHeader } from '@/lib/use-auto-hide-header';
import { isOpenJob } from '@/lib/card-job';
import type { SearchJob, SearchSection, SiteSearchResult } from '@/lib/site-search';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  GraduationCap,
  Wrench,
  Briefcase,
  Building,
  Building2,
  MapPin,
  Train,
  Landmark,
  ShieldCheck,
  FileText
};

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onSearchSubmit?: () => void;
}

export default function Header({
  searchQuery = '',
  onSearchChange,
  onSearchSubmit
}: HeaderProps) {
  const router = useRouter();
  const go = (href: string) => {
    startPageLoad(href);
    router.push(href);
  };
  const pathname = usePathname() || '/';
  useAutoHideHeader();
  const { settings, latestJobs } = useSiteSettings();
  const { branding, theme, hero, headerNav } = settings;

  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);
  const [internalQuery, setInternalQuery] = useState(searchQuery);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isBellOpen, setIsBellOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isPhoneSearchOpen, setIsPhoneSearchOpen] = useState(false);
  const isHome = normalizePath(pathname) === '/';

  // "More" in the phone's bottom bar opens the same menu
  useEffect(() => {
    const open = () => setIsMobileMenuOpen(true);
    window.addEventListener(MENU_EVENT, open);
    return () => window.removeEventListener(MENU_EVENT, open);
  }, []);
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMobileMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen]);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  if (prevSearchQuery !== searchQuery) {
    setPrevSearchQuery(searchQuery);
    setInternalQuery(searchQuery);
  }

  const effectiveQuery = internalQuery;
  const latestAlerts = useMemo(() => latestJobs.filter(isOpenJob).slice(0, 5), [latestJobs]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(target) &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(target)
      ) {
        setIsDropdownOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(target)) {
        setIsBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live results from the whole site (all notifications, exam updates, states, departments, pages)
  const [remote, setRemote] = useState<SiteSearchResult | null>(null);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    const q = effectiveQuery.trim();
    if (!q) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      setSearching(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: SiteSearchResult | null) => {
          if (data) setRemote(data);
          setSearching(false);
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setSearching(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [effectiveQuery]);

  const fresh = remote && remote.query === effectiveQuery.trim().slice(0, 120) ? remote : null;
  const suggestions: SearchJob[] = fresh ? fresh.jobs.slice(0, 6) : [];
  const sectionHits: SearchSection[] = fresh ? fresh.sections.slice(0, 4) : [];
  const dropdownLinks = [...sectionHits.map((s) => s.href), ...suggestions.map((j) => `/jobs/${j.slug}`)];

  const popularKeywords = hero.popularSearchKeywords || [
    'TS Police',
    'SSC CGL',
    'RRB',
    'UPSC',
    'SBI PO',
    '10th Pass'
  ];

  const handleInputChange = (val: string) => {
    setInternalQuery(val);
    onSearchChange?.(val);
    setActiveIndex(-1);
    setIsDropdownOpen(val.trim().length >= 1);
  };

  const executeSearchSubmit = () => {
    setIsDropdownOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit();
    } else if (effectiveQuery.trim()) {
      go(`/search?q=${encodeURIComponent(effectiveQuery.trim())}`);
    } else {
      go('/govt-jobs');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsDropdownOpen(true);
      setActiveIndex((prev) => (prev < dropdownLinks.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsDropdownOpen(true);
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : dropdownLinks.length - 1));
    } else if (e.key === 'Enter') {
      if (isDropdownOpen && activeIndex >= 0 && dropdownLinks[activeIndex]) {
        e.preventDefault();
        setIsDropdownOpen(false);
        go(dropdownLinks[activeIndex]);
      } else {
        e.preventDefault();
        executeSearchSubmit();
      }
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
      setActiveIndex(-1);
    }
  };

  // Exam update pages are always in the menu, whatever the saved nav holds
  const EXAM_NAV = [
    { label: 'Admit Card', href: '/admit-cards', icon: 'FileText' },
    { label: 'Answer Key', href: '/answer-keys', icon: 'FileText' },
    { label: 'Result', href: '/results', icon: 'FileText' },
    { label: 'Syllabus', href: '/syllabus', icon: 'FileText' }
  ];
  const baseNav = withProgramLinks(headerNav);
  const navItems = [...baseNav, ...EXAM_NAV.filter((e) => !baseNav.some((h) => h.href === e.href))].map((item) => ({
    ...item,
    iconComp: (item.icon && ICON_MAP[item.icon]) || Briefcase
  }));

  const drawerQuickLinks = [
    { label: 'Railway Jobs (RRB)', href: '/jobs-by-department/railway', icon: Train },
    { label: 'Banking (SBI / IBPS / RBI)', href: '/jobs-by-department/bank', icon: Landmark },
    { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', icon: ShieldCheck },
    { label: '10th Pass Govt Jobs', href: '/jobs-by-qualification/10th-pass', icon: FileText },
    { label: 'Graduate Govt Jobs', href: '/jobs-by-qualification/graduate', icon: Briefcase },
    { label: 'All 28 States & 8 UTs', href: '/jobs-by-state', icon: MapPin }
  ];

  const renderBrandLogo = (size = 40) => {
    if (branding.logoUrl) {
      return (
        <img
          src={branding.logoUrl.replace('/brand/icon-512.png', '/brand/icon-192.png')}
          alt={branding.brandName}
          style={{ width: size, height: size }}
          className="object-contain rounded-lg"
        />
      );
    }
    return <Emblem type="brand" size={size} />;
  };

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-slate-200/90 shadow-2xs no-print ga-header"
      style={{ backgroundColor: theme.headerBg || '#ffffff' }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="max-md:hidden lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <div className="shrink-0 drop-shadow-xs group-hover:scale-105 transition-transform">
              {renderBrandLogo(40)}
            </div>
            <div className="leading-tight">
              <span className="block font-extrabold text-lg sm:text-2xl tracking-tight text-slate-900">
                {branding.brandName}
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden min-[1360px]:block ga-tagline">
                {branding.tagline}
              </p>
            </div>
          </Link>
        </div>

        <DesktopNav items={baseNav} exams={EXAM_NAV} quick={drawerQuickLinks} quote={branding.headerQuote} />

        {/* Search: in the bar on tablets, under it on desktop */}
        <div ref={desktopSearchRef} data-open={isPhoneSearchOpen || undefined} className={`ga-search flex-1 max-w-xl mx-2 relative ${isHome ? 'max-lg:hidden' : 'max-md:hidden'}`}>
          <div className="relative flex items-center bg-slate-50 border border-slate-300 rounded-lg p-1 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white focus-within:border-blue-500 transition-all shadow-2xs">
            <div className="pl-3 pr-2 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={effectiveQuery}
              onChange={(e) => handleInputChange(e.target.value)}
              onFocus={() => {
                if (effectiveQuery.trim().length >= 1) setIsDropdownOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search jobs, exams, departments (e.g. SSC CGL, RRB, TS Police...)"
              aria-label="Search government jobs"
              className="w-full bg-transparent py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
              autoComplete="off"
            />
            {effectiveQuery && (
              <button
                type="button"
                onClick={() => handleInputChange('')}
                className="p-1 text-slate-400 hover:text-slate-600 transition mr-1 cursor-pointer"
                aria-label="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={executeSearchSubmit}
              style={{ backgroundColor: theme.primaryBlue }}
              className="text-white font-bold text-xs px-5 py-2 rounded-md shadow-xs hover:opacity-90 transition-opacity cursor-pointer shrink-0"
            >
              Search
            </button>
          </div>

          {isDropdownOpen && effectiveQuery.trim().length >= 1 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200/95 shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>{fresh ? `Notifications (${fresh.jobs.length}${fresh.jobs.length >= 8 ? '+' : ''})` : 'Searching…'}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
                  ↑ ↓ Navigate • Enter Select • Esc Close
                </span>
              </div>

              {sectionHits.length > 0 && (
                <div className="px-3 py-2 border-b border-slate-100 flex flex-wrap gap-1.5">
                  {sectionHits.map((s, idx) => (
                    <Link
                      key={s.href}
                      href={s.href}
                      onClick={() => setIsDropdownOpen(false)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition ${
                        activeIndex === idx ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                      }`}
                    >
                      {s.label} <span className="font-medium opacity-70">· {s.kind}</span>
                    </Link>
                  ))}
                </div>
              )}

              {suggestions.length > 0 ? (
                <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto custom-scrollbar">
                  {suggestions.map((job, i) => {
                    const isSelected = activeIndex === sectionHits.length + i;
                    return (
                      <Link
                        key={job.id}
                        href={`/jobs/${job.slug}`}
                        onClick={() => setIsDropdownOpen(false)}
                        className={`p-3 flex items-center justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'bg-blue-50/90 text-blue-900 border-l-4 border-blue-600 pl-2.5'
                            : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="shrink-0">
                            <Emblem type={job.orgAbbreviation || job.logoText || job.department} size={36} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              {job.isNew && (
                                <span className="bg-rose-100 text-rose-700 text-[9px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 leading-none">
                                  New
                                </span>
                              )}
                              <span className="font-bold text-xs sm:text-[13px] text-slate-900 truncate">
                                {job.title}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {job.organization} • <span className="text-slate-700 font-semibold">{job.department}</span>
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              {job.totalVacancies ? (
                                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60">
                                  {job.totalVacancies.toLocaleString('en-IN')} Post{job.totalVacancies === 1 ? '' : 's'}
                                </span>
                              ) : null}
                              {job.updates.map((u) => (
                                <span key={u} className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60">
                                  {u}
                                </span>
                              ))}
                              {job.status === 'Closed' ? (
                                <span className="text-[10px] text-slate-500 font-medium">Closed</span>
                              ) : job.lastDateToApply ? (
                                <span className="text-[10px] text-slate-500 font-medium">Last Date: {job.lastDateToApply}</span>
                              ) : null}
                              {job.posted && (
                                <span className="text-[10px] text-slate-400 font-medium" title={job.updated ? `Updated ${job.updated}` : undefined}>
                                  Posted {job.posted}{job.updated ? ` • Updated ${job.updated}` : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              ) : fresh && !sectionHits.length ? (
                <div className="p-5 text-center space-y-3">
                  <p className="text-xs font-bold text-slate-800">
                    Nothing found for &ldquo;{effectiveQuery}&rdquo;. Try the post name or the organisation.
                  </p>
                  <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400">Popular:</span>
                    {popularKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => handleInputChange(kw)}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-blue-600 hover:bg-blue-50 border border-slate-200 transition cursor-pointer"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              ) : !fresh ? (
                <div className="p-5 text-center text-xs text-slate-500">{searching ? 'Searching all notifications…' : ' '}</div>
              ) : null}

              <div className="p-2.5 bg-slate-100/70 border-t border-slate-200/80 text-center">
                <button
                  type="button"
                  onClick={executeSearchSubmit}
                  className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>See all results for &ldquo;{effectiveQuery}&rdquo;</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              // After the box has become visible; a hidden field cannot take the cursor
              if (!isPhoneSearchOpen) setTimeout(() => [desktopSearchRef, mobileSearchRef].forEach((r) => r.current?.querySelector('input')?.focus()), 60);
              setIsPhoneSearchOpen((v) => !v);
            }}
            aria-expanded={isPhoneSearchOpen}
            aria-label={isPhoneSearchOpen ? 'Close search' : 'Search jobs'}
            className={`ga-search-toggle md:max-lg:hidden flex h-11 w-11 items-center justify-center rounded-full text-slate-800 ${isHome ? 'max-lg:hidden' : ''}`}
          >
            {isPhoneSearchOpen ? <X className="w-6 h-6" /> : <Search className="w-6 h-6" />}
          </button>
          <div ref={bellRef} className="relative">
            <button
              type="button"
              onClick={() => setIsBellOpen((prev) => !prev)}
              className="relative p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-full transition cursor-pointer group ga-bell"
              title="Latest Job Alerts"
              aria-label="Toggle latest job alerts"
              aria-expanded={isBellOpen}
            >
              <Bell className="w-5 h-5 text-slate-700 group-hover:text-blue-600" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-2xs">
                {latestAlerts.length}
              </span>
            </button>

            {isBellOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden ga-pop">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900">
                    Latest Verified Notifications
                  </span>
                  <Link
                    href="/govt-jobs"
                    onClick={() => setIsBellOpen(false)}
                    className="text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    View All
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {latestAlerts.map((job) => (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.slug}`}
                      onClick={() => setIsBellOpen(false)}
                      className="block p-3 hover:bg-blue-50/50 transition"
                    >
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">
                        {job.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {job.totalVacancies.toLocaleString('en-IN')} Posts • Last Date: {job.lastDateToApply}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/job-alerts"
            aria-label="Free Job Alerts"
            className="ga-alertbtn max-md:hidden inline-flex items-center gap-1.5 p-2 sm:px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold shadow-xs transition shrink-0"
          >
            <BellRing className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Free Job Alerts</span>
          </Link>

        </div>
      </div>

      {/* Mobile Search */}
      <div ref={mobileSearchRef} className={`md:hidden px-4 pb-3 relative ga-phone-search ${isPhoneSearchOpen && !isHome ? '' : 'hidden'}`}>
        <div className="relative flex items-center bg-slate-50 border border-slate-300 rounded-lg p-1">
          <div className="pl-3 pr-2 text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={effectiveQuery}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={() => {
              if (effectiveQuery.trim().length >= 1) setIsDropdownOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search SSC, RRB, Police, Bank..."
            aria-label="Search government jobs on mobile"
            className="w-full bg-transparent py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
            autoComplete="off"
          />
          {effectiveQuery && (
            <button
              type="button"
              onClick={() => handleInputChange('')}
              className="p-1 text-slate-400 hover:text-slate-600 mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={executeSearchSubmit}
            style={{ backgroundColor: theme.primaryBlue }}
            className="text-white font-bold text-xs px-3.5 py-1.5 rounded-md"
          >
            Go
          </button>
        </div>
      </div>

      {/* Horizontal Nav */}
      <nav
        aria-label="Sections"
        className="max-md:hidden lg:hidden border-t border-slate-200 overflow-x-auto no-scrollbar"
        style={{ backgroundColor: theme.headerBg || '#ffffff' }}
      >
        <div className="max-w-[1440px] mx-auto px-4 flex items-center justify-between gap-2 min-w-max">
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.iconComp;
              const isActive = normalizePath(pathname) === normalizePath(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  style={
                    isActive
                      ? { color: theme.primaryBlue, borderBottomColor: theme.primaryBlue }
                      : undefined
                  }
                  className={`flex items-center gap-1.5 py-2 px-3 text-xs font-medium transition-colors ${
                    isActive
                      ? 'font-bold bg-blue-50/70 border-b-2'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50 border-b-2 border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-3 text-[11px] font-semibold text-slate-500">
            <Link href="/about" className="hover:text-blue-600 transition">
              About Us
            </Link>
            <Link href="/editorial-policy" className="hover:text-blue-600 transition">
              Editorial Policy
            </Link>
            <Link href="/contact" className="hover:text-blue-600 transition">
              Contact
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex ga-drawer" role="dialog" aria-modal="true" aria-label="Menu">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-y-auto p-5 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                {renderBrandLogo(32)}
                <span className="font-extrabold text-base text-slate-900">
                  {branding.brandName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <InstallMenuItem className="ga-install-item" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                Explore Recruitments
              </p>
              {navItems.map((item) => {
                const Icon = item.iconComp;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Icon className="w-4 h-4 text-blue-600" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1 border-t border-slate-100 pt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                Popular Categories
              </p>
              {drawerQuickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Icon className="w-4 h-4 text-slate-500" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="lg:hidden space-y-1 border-t border-slate-100 pt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">About the portal</p>
              {[['Free job alerts', '/job-alerts'], ['About us', '/about'], ['Editorial policy', '/editorial-policy'], ['Contact', '/contact'], ['Disclaimer', '/disclaimer'], ['Privacy policy', '/privacy-policy'], ['Terms', '/terms-and-conditions']].map(([label, href]) => (
                <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
