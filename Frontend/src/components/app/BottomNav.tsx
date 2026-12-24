'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BellRing, BriefcaseBusiness, CalendarDays, Ellipsis, House } from 'lucide-react';

/** Fired by "More"; the header opens its menu. */
export const MENU_EVENT = 'gca:open-menu';

const TABS = [
  { label: 'Home', href: '/', icon: House, match: /^\/$/ },
  { label: 'Jobs', href: '/govt-jobs', icon: BriefcaseBusiness, match: /^\/(govt-jobs|jobs|walk-in-jobs|internships|apprenticeships|search)(\/|$)|^\/jobs-by-/ },
  { label: 'Exams', href: '/admit-cards', icon: CalendarDays, match: /^\/(admit-cards|answer-keys|results|syllabus)(\/|$)/ },
  { label: 'Alerts', href: '/job-alerts', icon: BellRing, match: /^\/job-alerts(\/|$)/ }
];

/** App-style bar at the bottom of phones and small tablets. */
export default function BottomNav() {
  const pathname = usePathname() || '/';
  return (
    <nav aria-label="Main" className="ga-nav no-print">
      {TABS.map(({ label, href, icon: Icon, match }) => {
        const on = match.test(pathname);
        return (
          <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={on ? 'on' : undefined}>
            <Icon aria-hidden />
            {label}
          </Link>
        );
      })}
      <button type="button" aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event(MENU_EVENT))}>
        <Ellipsis aria-hidden />
        More
      </button>
    </nav>
  );
}
