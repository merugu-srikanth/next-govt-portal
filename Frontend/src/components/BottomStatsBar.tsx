import React from 'react';
import { FileText, Map, Layers, CheckCircle2 } from 'lucide-react';

interface BottomStatsBarProps {
  totalJobs?: number;
  totalDepartments?: number;
}

export default function BottomStatsBar({
  totalJobs = 22,
  totalDepartments = 10
}: BottomStatsBarProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 my-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 flex-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-slate-900 text-base sm:text-lg leading-tight">
                {totalJobs}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Verified Listings
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
              <Map className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-slate-900 text-base sm:text-lg leading-tight">
                28 + 8
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                States &amp; UTs Directory
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-slate-900 text-base sm:text-lg leading-tight">
                {totalDepartments}+
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Job Categories
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-slate-900 text-base sm:text-lg leading-tight">
                100%
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Free &amp; Source-Linked
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2 sm:pt-0 border-t sm:border-0 border-slate-100 shrink-0">
          <div className="text-right">
            <span className="block text-xs font-bold text-slate-900 leading-tight">
              Public Career Guidance
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Built for Indian Aspirants
            </span>
          </div>

          <div className="w-10 h-6 rounded shadow-2xs overflow-hidden flex flex-col border border-slate-200" aria-hidden="true">
            <div className="h-2 bg-[#FF9933]" />
            <div className="h-2 bg-white flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full border border-blue-900" />
            </div>
            <div className="h-2 bg-[#128807]" />
          </div>
        </div>
      </div>
    </div>
  );
}
