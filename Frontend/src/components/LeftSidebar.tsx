'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { StudentIllustration } from './Emblem';
import JobAlertsCta from './JobAlertsCta';
import { useSiteSettings } from './SiteSettingsProvider';

/** Side cards of the home page. The shortcut list it once held repeated the main menu. */
export default function LeftSidebar() {
  const { settings } = useSiteSettings();
  const { hero, theme } = settings;

  return (
    <aside className="w-56 shrink-0 space-y-4 pb-6">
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
