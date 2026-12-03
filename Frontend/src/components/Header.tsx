'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  Bell,
  Home,
  Briefcase,
  Building,
  Building2,
  ArrowRight,
  X,
  Sparkles,
  Menu,
  MapPin,
  Train,
  Landmark,
  ShieldCheck,
  FileText
} from 'lucide-react';
import Emblem from './Emblem';
import { ALL_JOBS } from '@/lib/jobs-data';
import { slugify } from '@/lib/jobs-service';
import { SITE_CONFIG, normalizePath } from '@/lib/site-config';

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
  const pathname = usePathname() || '/';

  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);
  const [internalQuery, setInternalQuery] = useState(searchQuery);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isBellOpen, setIsBellOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  if (prevSearchQuery !== searchQuery) {
    setPrevSearchQuery(searchQuery);
    setInternalQuery(searchQuery);
  }

  const effectiveQuery = internalQuery;

  const latestAlerts = useMemo(() => ALL_JOBS.slice(0, 5), []);

  // Close popovers on click outside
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

  const suggestions = useMemo(() => {
    const q = effectiveQuery.trim().toLowerCase();
    if (!q) return [];

    return ALL_JOBS.filter((job) => {
      return (
        job.title.toLowerCase().includes(q) ||
        job.organization.toLowerCase().includes(q) ||
        (job.orgAbbreviation && job.orgAbbreviation.toLowerCase().includes(q)) ||
        job.department.toLowerCase().includes(q) ||
        job.postNames.some((p) => p.toLowerCase().includes(q)) ||
        job.state.some((s) => s.toLowerCase().includes(q)) ||
        job.qualifications.some((qual) => qual.toLowerCase().includes(q)) ||
        (job.cadreTag && job.cadreTag.toLowerCase().includes(q))
      );
    })
      .sort((a, b) => {
        const aTitleStarts =
          a.title.toLowerCase().startsWith(q) ||
          (a.orgAbbreviation && a.orgAbbreviation.toLowerCase().startsWith(q));
        const bTitleStarts =
          b.title.toLowerCase().startsWith(q) ||
          (b.orgAbbreviation && b.orgAbbreviation.toLowerCase().startsWith(q));
        if (aTitleStarts && !bTitleStarts) return -1;
        if (!aTitleStarts && bTitleStarts) return 1;
        return 0;
      })
      .slice(0, 6);
  }, [effectiveQuery]);

  const matchedDepartments = useMemo(() => {
    const q = effectiveQuery.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    const depts = new Set<string>();
    ALL_JOBS.forEach((j) => {
      if (j.department.toLowerCase().includes(q)) {
        depts.add(j.department);
      }
    });
    return Array.from(depts).slice(0, 3);
  }, [effectiveQuery]);

  const popularKeywords = ['TS Police', 'SSC CGL', 'RRB', 'UPSC', 'SBI PO', '10th Pass'];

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
      router.push(`/govt-jobs?q=${encodeURIComponent(effectiveQuery.trim())}`);
    } else {
      router.push('/govt-jobs');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsDropdownOpen(true);
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsDropdownOpen(true);
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (isDropdownOpen && activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        setIsDropdownOpen(false);
        router.push(`/jobs/${suggestions[activeIndex].slug}`);
      } else {
        e.preventDefault();
        executeSearchSubmit();
      }
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
      setActiveIndex(-1);
    }
  };

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'All Jobs', href: '/govt-jobs', icon: Briefcase },
    { label: 'State Jobs', href: '/jobs-by-state', icon: Building },
    { label: 'Central Jobs', href: '/jobs-by-department', icon: Building2 },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: Briefcase }
  ];

  const drawerQuickLinks = [
    { label: 'Railway Jobs (RRB)', href: '/jobs-by-department/railway', icon: Train },
    { label: 'Banking (SBI / IBPS / RBI)', href: '/jobs-by-department/bank', icon: Landmark },
    { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', icon: ShieldCheck },
    { label: '10th Pass Govt Jobs', href: '/jobs-by-qualification/10th-pass', icon: FileText },
    { label: 'Graduate Govt Jobs', href: '/jobs-by-qualification/graduate', icon: Briefcase },
    { label: 'All 28 States & 8 UTs', href: '/jobs-by-state', icon: MapPin }
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/90 shadow-2xs no-print">
      {/* Top Main Branding & Search Header Bar */}
      <div className="max-w-[1440px] mx-auto px-4 py-2.5 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Mobile Drawer Button + Brand Emblem + Title */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="xl:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <div className="shrink-0 drop-shadow-xs group-hover:scale-105 transition-transform">
              <Emblem type="brand" size={40} />
            </div>
            <div className="leading-tight">
              <span className="block font-extrabold text-lg sm:text-2xl tracking-tight text-slate-900">
                {SITE_CONFIG.brandName}
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Verified Govt Jobs • Exam Guides • Official Links
              </p>
            </div>
          </Link>
        </div>

        {/* Center: Search Bar with Live Auto-Suggestions Dropdown */}
        <div ref={desktopSearchRef} className="flex-1 max-w-xl mx-2 hidden md:block relative">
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
                title="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={executeSearchSubmit}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2 rounded-md shadow-xs transition-colors cursor-pointer shrink-0"
            >
              Search
            </button>
          </div>

          {/* Auto Suggestions Dropdown Panel */}
          {isDropdownOpen && effectiveQuery.trim().length >= 1 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200/95 shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Matching Jobs &amp; Notifications ({suggestions.length})</span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
                  ↑ ↓ Navigate • Enter Select • Esc Close
                </span>
              </div>

              {suggestions.length > 0 ? (
                <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto custom-scrollbar">
                  {suggestions.map((job, idx) => {
                    const isSelected = activeIndex === idx;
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
                            <Emblem type={job.orgAbbreviation || job.logoText} size={36} />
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
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60">
                                {job.totalVacancies.toLocaleString()} Posts
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                Last Date: {job.lastDateToApply}
                              </span>
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="p-5 text-center space-y-3">
                  <p className="text-xs font-bold text-slate-800">
                    No jobs found matching &ldquo;{effectiveQuery}&rdquo;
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
              )}

              {matchedDepartments.length > 0 && (
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-2 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                    Category:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedDepartments.map((dept) => (
                      <Link
                        key={dept}
                        href={`/jobs-by-department/${slugify(dept)}`}
                        onClick={() => setIsDropdownOpen(false)}
                        className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {dept} →
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-2.5 bg-slate-100/70 border-t border-slate-200/80 text-center">
                <button
                  type="button"
                  onClick={executeSearchSubmit}
                  className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Search all notifications for &ldquo;{effectiveQuery}&rdquo;</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Tools: Working Alerts Bell + Editorial Quick Links */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Interactive Notification Bell Popover */}
          <div ref={bellRef} className="relative">
            <button
              type="button"
              onClick={() => setIsBellOpen((prev) => !prev)}
              className="relative p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-full transition cursor-pointer group"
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
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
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
                        {job.totalVacancies.toLocaleString()} Posts • Last Date: {job.lastDateToApply}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden xl:block text-right text-xs font-medium text-slate-600 italic border-l border-slate-200 pl-3 leading-snug">
            &ldquo;Small Steps Today,
            <br />
            <span className="font-bold text-slate-800 not-italic">Big Success Tomorrow&rdquo;</span>
          </div>

          <Link
            href="/govt-jobs"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors shrink-0"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Browse Jobs</span>
            <span className="sm:hidden">Jobs</span>
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div ref={mobileSearchRef} className="md:hidden px-4 pb-2.5 relative">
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
              aria-label="Clear mobile search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={executeSearchSubmit}
            className="bg-blue-600 text-white font-bold text-xs px-3.5 py-1.5 rounded-md"
          >
            Go
          </button>
        </div>

        {isDropdownOpen && effectiveQuery.trim().length >= 1 && (
          <div className="absolute top-full left-4 right-4 mt-1 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden max-h-[320px] overflow-y-auto custom-scrollbar divide-y divide-slate-100">
            <div className="p-2 bg-slate-50 text-[11px] font-bold text-slate-600">
              Matching Jobs ({suggestions.length})
            </div>
            {suggestions.length > 0 ? (
              suggestions.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.slug}`}
                  onClick={() => setIsDropdownOpen(false)}
                  className="p-2.5 flex items-center gap-2 hover:bg-slate-50 text-xs"
                >
                  <Emblem type={job.orgAbbreviation || job.logoText} size={28} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 truncate">{job.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{job.organization}</p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-slate-500">
                No jobs found for &ldquo;{effectiveQuery}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      {/* Horizontal Nav Bar */}
      <nav aria-label="Primary navigation" className="border-t border-slate-200 bg-white overflow-x-auto no-scrollbar">
        <div className="max-w-[1440px] mx-auto px-4 flex items-center justify-between gap-2 min-w-max">
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = normalizePath(pathname) === normalizePath(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-1.5 py-2 px-3 text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600 font-bold bg-blue-50/70 border-b-2 border-blue-600'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50 border-b-2 border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-3 text-[11px] font-semibold text-slate-500">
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

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-y-auto p-5 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Emblem type="brand" size={32} />
                <span className="font-extrabold text-base text-slate-900">
                  {SITE_CONFIG.brandName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                Explore Recruitments
              </p>
              {navItems.map((item) => {
                const Icon = item.icon;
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

            <div className="space-y-1 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                Transparency &amp; Policies
              </p>
              <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-1.5 hover:text-blue-600">
                About Us
              </Link>
              <Link href="/editorial-policy" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-1.5 hover:text-blue-600">
                Editorial &amp; Fact-Check Policy
              </Link>
              <Link href="/disclaimer" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-1.5 hover:text-blue-600">
                Non-Affiliation Disclaimer
              </Link>
              <Link href="/privacy-policy" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-1.5 hover:text-blue-600">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-1.5 hover:text-blue-600">
                Terms &amp; Conditions
              </Link>
              <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-1.5 hover:text-blue-600">
                Contact &amp; Corrections
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
