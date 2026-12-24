import AlertsLine from '@/components/app/AlertsLine';
import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SearchX, Home, Briefcase, MapPin } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-16 w-full flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs space-y-5 w-full">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <SearchX className="w-8 h-8" />
          </div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
            404 • Page Not Found
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            We Could Not Find That Recruitment Page
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            The notification link may have moved, expired, or been mistyped. Use one of the verified sections below to explore active Central and State government job openings.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition shadow-xs"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/govt-jobs"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition"
            >
              <Briefcase className="w-4 h-4" />
              <span>Browse Active Jobs</span>
            </Link>
            <Link
              href="/jobs-by-state"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition"
            >
              <MapPin className="w-4 h-4" />
              <span>State Directory</span>
            </Link>
          </div>
          <AlertsLine />
        </div>
      </main>
      <Footer />
    </div>
  );
}
