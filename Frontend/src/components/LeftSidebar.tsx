'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Briefcase,
  MapPin,
  Building2,
  ArrowRight,
  Train,
  Landmark,
  ShieldCheck
} from 'lucide-react';
import { StudentIllustration } from './Emblem';
import { normalizePath } from '@/lib/site-config';

export default function LeftSidebar() {
  const pathname = usePathname() || '/';

  const menuItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'All Jobs', href: '/govt-jobs', icon: Briefcase },
    { label: 'State Wise Jobs', href: '/jobs-by-state', icon: MapPin },
    { label: 'Central Government', href: '/jobs-by-department', icon: Building2 },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: Briefcase },
    { label: 'Railway Jobs', href: '/jobs-by-department/railway', icon: Train },
    { label: 'Banking Jobs', href: '/jobs-by-department/bank', icon: Landmark },
    { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', icon: ShieldCheck }
  ];

  return (
    <aside className="w-56 shrink-0 space-y-4 pb-6">
      <nav aria-label="Category shortcuts" className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-2.5 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = normalizePath(pathname) === normalizePath(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs font-bold'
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

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 text-center space-y-2.5">
        <div className="w-28 h-20 mx-auto">
          <StudentIllustration className="w-full h-full" />
        </div>
        <div>
          <h4 className="font-extrabold text-slate-900 text-sm leading-tight">
            Prepare Today
          </h4>
          <p className="font-bold text-slate-800 text-xs leading-tight">
            For a Better Tomorrow
          </p>
        </div>
        <Link
          href="/govt-jobs"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
        >
          <span>Explore Active Jobs</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </aside>
  );
}
