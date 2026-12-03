'use client';

import React from 'react';

interface QuickPill {
  id: string;
  label: string;
  icon: string;
  count: number;
}

interface QuickFilterPillsProps {
  pills: QuickPill[];
  activePill: string;
  onSelectPill: (pillId: string) => void;
}

export default function QuickFilterPills({
  pills,
  activePill,
  onSelectPill
}: QuickFilterPillsProps) {
  return (
    <div className="w-full overflow-x-auto py-3 no-scrollbar">
      <div className="flex items-center gap-2.5 min-w-max px-4 max-w-7xl mx-auto">
        {pills.map((pill) => {
          const isActive = activePill === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onSelectPill(pill.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{pill.icon}</span>
              <span>{pill.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive
                    ? 'bg-slate-800 text-slate-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
