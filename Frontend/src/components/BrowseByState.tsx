'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
import { JobNotification } from '@/types/job';

interface BrowseByStateProps {
  selectedState: string;
  onSelectState: (state: string) => void;
  jobs?: JobNotification[];
}

export default function BrowseByState({
  selectedState,
  onSelectState,
  jobs = []
}: BrowseByStateProps) {
  const states = useMemo(() => {
    const base = [
      { name: 'Telangana', pinColor: 'text-rose-600', pinBg: 'bg-rose-50', pinBorder: 'border-rose-200' },
      { name: 'Andhra Pradesh', pinColor: 'text-amber-600', pinBg: 'bg-amber-50', pinBorder: 'border-amber-200' },
      { name: 'Maharashtra', pinColor: 'text-blue-600', pinBg: 'bg-blue-50', pinBorder: 'border-blue-200' },
      { name: 'Karnataka', pinColor: 'text-emerald-600', pinBg: 'bg-emerald-50', pinBorder: 'border-emerald-200' },
      { name: 'Tamil Nadu', pinColor: 'text-purple-600', pinBg: 'bg-purple-50', pinBorder: 'border-purple-200' },
      { name: 'Uttar Pradesh', pinColor: 'text-sky-600', pinBg: 'bg-sky-50', pinBorder: 'border-sky-200' },
      { name: 'Bihar', pinColor: 'text-orange-600', pinBg: 'bg-orange-50', pinBorder: 'border-orange-200' },
      { name: 'Delhi', pinColor: 'text-teal-600', pinBg: 'bg-teal-50', pinBorder: 'border-teal-200' }
    ];

    return base.map((st) => {
      const localCount = jobs.filter((j) =>
        j.state.some((s) => s.toLowerCase() === st.name.toLowerCase())
      ).length;
      const allIndiaCount = jobs.filter((j) =>
        j.state.some((s) => s.toLowerCase() === 'all india')
      ).length;
      const label = localCount > 0 ? `${localCount} State + ${allIndiaCount} Central` : `${allIndiaCount} All-India`;
      return { ...st, count: label };
    });
  }, [jobs]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
            <MapPin className="w-4 h-4 fill-blue-200" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight flex items-center gap-1.5">
              <span>Browse Jobs by State</span>
              <span className="hidden sm:inline-block text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 px-2 py-0.5 rounded-full">
                Location Wise
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 font-medium">
              State Government Notifications &amp; Regional PSC Guides
            </p>
          </div>
        </div>

        <Link
          href="/jobs-by-state"
          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group"
        >
          <span>View All 28 States</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-9 gap-2 sm:gap-2.5">
        {states.map((st) => {
          const isSelected = selectedState.toLowerCase() === st.name.toLowerCase();

          return (
            <button
              key={st.name}
              type="button"
              onClick={() => onSelectState(isSelected ? '' : st.name)}
              className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 min-h-[86px] hover:-translate-y-0.5 group ${
                isSelected
                  ? 'bg-blue-600 border-blue-600 text-white font-bold shadow-xs ring-2 ring-blue-300'
                  : 'bg-white border-slate-200/90 text-slate-800 hover:bg-slate-50/80 hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  isSelected
                    ? 'bg-white/20 text-white shadow-xs'
                    : `${st.pinBg} ${st.pinColor} border ${st.pinBorder} group-hover:scale-110`
                }`}
              >
                <MapPin className="w-5 h-5 fill-current/20 drop-shadow-2xs" />
              </div>

              <span
                className={`text-[11px] font-bold leading-tight line-clamp-1 ${
                  isSelected ? 'text-white' : 'text-slate-900'
                }`}
              >
                {st.name}
              </span>

              <span
                className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full leading-tight line-clamp-1 ${
                  isSelected
                    ? 'bg-white text-blue-700 font-extrabold'
                    : 'bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700'
                }`}
              >
                {st.count}
              </span>
            </button>
          );
        })}

        <Link
          href="/jobs-by-state"
          className="p-2 sm:p-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-slate-800 hover:bg-white hover:border-blue-400 hover:shadow-xs transition-all text-center flex flex-col items-center justify-center gap-1.5 min-h-[86px] group"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center text-xs font-black group-hover:scale-110 transition-transform">
            <MapPin className="w-5 h-5 fill-current/20" />
          </div>
          <span className="text-[11px] font-bold leading-tight text-slate-900">More States</span>
          <span className="text-[9px] font-semibold text-slate-600 bg-slate-200/70 px-1.5 py-0.5 rounded-full">
            28 States &amp; 8 UTs
          </span>
        </Link>
      </div>
    </div>
  );
}
