'use client';

import { withProgramLinks } from '@/lib/programs';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Briefcase, MapPin, Building2, ArrowRight, Train, Landmark, ShieldCheck, GraduationCap, Wrench } from 'lucide-react';
import { StudentIllustration } from './Emblem';
import JobAlertsCta from './JobAlertsCta';
import { normalizePath } from '@/lib/site-config';
import { useSiteSettings } from './SiteSettingsProvider';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  GraduationCap,
  Wrench,
  Briefcase,
  MapPin,
  Building2,
  Train,
  Landmark,
  ShieldCheck
};

export default function LeftSidebar() {
  const pathname = usePathname() || '/';
  const { settings } = useSiteSettings();
  const { leftSidebarLinks, hero, theme } = settings;

  return (
    <aside className="w-56 shrink-0 space-y-4 pb-6">
      <nav
        aria-label="Category shortcuts"
        className="rounded-2xl border border-slate-200/90 shadow-2xs p-2.5 space-y-1"
        style={{ backgroundColor: theme.surfaceBg || '#ffffff' }}
      >
        {withProgramLinks(leftSidebarLinks).map((item) => {
          const Icon = (item.icon && ICON_MAP[item.icon]) || Briefcase;
          const isActive = normalizePath(pathname) === normalizePath(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              style={isActive ? { backgroundColor: theme.primaryBlue } : undefined}
              className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'text-white shadow-xs font-bold'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-blue-600'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive
                    ? 'text-white'
                    : item.label === 'State Wise Jobs'
                    ? 'text-emerald-600'
                    : 'text-slate-500'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div
        className="rounded-2xl border border-slate-200/90 shadow-2xs p-4 text-center space-y-2.5"
        style={{ backgroundColor: theme.surfaceBg || '#ffffff' }}
      >
        <div className="w-28 h-20 mx-auto">
          <StudentIllustration className="w-full h-full" />
        </div>
        <div>
          <h2 className="font-extrabold text-slate-900 text-sm leading-tight">
            {hero.sidebarPromoTitle}
          </h2>
          <p className="font-bold text-slate-800 text-xs leading-tight">
            {hero.sidebarPromoSubtitle}
          </p>
        </div>
        <Link
          href="/govt-jobs"
          style={{ backgroundColor: theme.primaryBlue }}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-white text-xs font-bold rounded-xl shadow-xs hover:opacity-90 transition-opacity"
        >
          <span>{hero.sidebarPromoCta}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <JobAlertsCta variant="sidebar" />
    </aside>
  );
}
