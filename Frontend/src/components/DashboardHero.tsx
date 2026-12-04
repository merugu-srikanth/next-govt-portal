'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Building2, BookOpen, CheckCircle, Flame } from 'lucide-react';
import IndiaMapGraphic from './IndiaMapGraphic';
import { useSiteSettings } from './SiteSettingsProvider';

interface DashboardHeroProps {
  totalJobs?: number;
  totalVacancies?: number;
  totalStates?: number;
}

const TAG_THEMES: Record<string, { style: string; dot: string }> = {
  indigo: { style: 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100', dot: 'bg-indigo-500' },
  emerald: { style: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100', dot: 'bg-emerald-500' },
  blue: { style: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100', dot: 'bg-blue-500' },
  rose: { style: 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100', dot: 'bg-rose-500' },
  amber: { style: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100', dot: 'bg-amber-500' },
  purple: { style: 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100', dot: 'bg-purple-500' }
};

export default function DashboardHero({
  totalJobs = 0,
  totalVacancies = 0,
  totalStates = 0
}: DashboardHeroProps) {
  const { settings } = useSiteSettings();
  const { hero, theme } = settings;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-50/95 via-sky-50/80 to-amber-50/50 rounded-2xl border border-blue-200/90 p-4 sm:p-6 shadow-xs">
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{
          background: `linear-gradient(90deg, ${theme.accentSaffron}, #ffffff, ${theme.accentGreen})`
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="space-y-3.5 lg:col-span-7 xl:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold bg-white/95 px-3 py-1 rounded-full border border-blue-200 shadow-2xs"
              style={{ color: theme.primaryNavy }}
            >
              <span className="italic font-serif">&ldquo;{hero.quote}&rdquo;</span>
            </div>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{hero.badgeText}</span>
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {hero.titlePrefix} <br className="hidden sm:inline" />
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${theme.primaryBlue}, #4f46e5, ${theme.accentGreen})`
                }}
              >
                {hero.titleHighlight}
              </span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
              {hero.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
            <div className="bg-white/95 rounded-xl p-2 sm:p-2.5 border border-blue-100 shadow-2xs text-center">
              <div className="text-base sm:text-lg font-black leading-none" style={{ color: theme.primaryBlue }}>
                {totalVacancies > 0 ? totalVacancies.toLocaleString('en-IN') : totalJobs}
              </div>
              <div className="text-[10px] font-bold text-slate-600 mt-1">Indexed Vacancies</div>
            </div>
            <div className="bg-white/95 rounded-xl p-2 sm:p-2.5 border border-emerald-100 shadow-2xs text-center">
              <div className="text-base sm:text-lg font-black leading-none" style={{ color: theme.accentGreen }}>
                {totalStates} Regions
              </div>
              <div className="text-[10px] font-bold text-slate-600 mt-1">States &amp; UTs</div>
            </div>
            <div className="bg-white/95 rounded-xl p-2 sm:p-2.5 border border-purple-100 shadow-2xs text-center">
              <div className="text-base sm:text-lg font-black text-purple-700 leading-none">10th to PG</div>
              <div className="text-[10px] font-bold text-slate-600 mt-1">All Qualifications</div>
            </div>
            <div className="bg-white/95 rounded-xl p-2 sm:p-2.5 border border-amber-100 shadow-2xs text-center">
              <div className="text-base sm:text-lg font-black text-amber-700 leading-none">
                {totalJobs} Drives
              </div>
              <div className="text-[10px] font-bold text-slate-600 mt-1">Admin-Verified Links</div>
            </div>
          </div>

          <div className="bg-white/85 backdrop-blur-xs rounded-xl p-2.5 border border-blue-100/90 shadow-2xs space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
              <span className="flex items-center gap-1 text-rose-600 font-extrabold">
                <Flame className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span>Popular Exam Sectors:</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium hidden sm:inline">Direct Category Links</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {hero.hotTags.map((tag) => {
                const th = TAG_THEMES[tag.colorTheme || 'blue'] || TAG_THEMES.blue;
                return (
                  <Link
                    key={tag.label}
                    href={tag.href}
                    className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold border px-2.5 py-0.5 rounded-lg transition ${th.style}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${th.dot}`} />
                    <span>{tag.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold pt-0.5">
            <span className="inline-flex items-center gap-1.5 bg-white text-emerald-800 border border-emerald-200/80 px-2.5 py-1 rounded-lg shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Admin-Approved Guides</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white text-blue-800 border border-blue-200/80 px-2.5 py-1 rounded-lg shadow-2xs">
              <Building2 className="w-3.5 h-3.5 text-blue-600" />
              <span>State &amp; Central Jobs</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white text-indigo-800 border border-indigo-200/80 px-2.5 py-1 rounded-lg shadow-2xs">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Syllabus &amp; Exam Prep</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white text-emerald-800 border border-emerald-200/80 px-2.5 py-1 rounded-lg shadow-2xs">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% Free Access</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center lg:col-span-5 xl:col-span-4">
          <IndiaMapGraphic />
        </div>
      </div>
    </div>
  );
}
