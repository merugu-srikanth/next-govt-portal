import React from 'react';
import Link from 'next/link';
import { ShieldAlert, CheckCircle2, Mail, Clock } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-8 pb-8 no-print w-full shrink-0">
      <div className="max-w-7xl mx-auto px-4">
        {/* Statutory Non-Affiliation Disclaimer Banner */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 mb-8 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1 text-xs leading-relaxed text-slate-300">
            <p className="font-bold text-amber-300 text-sm">
              Independent Educational Portal — Non-Government Affiliation Disclaimer
            </p>
            <p>
              {SITE_CONFIG.brandName} is an independent educational career-information platform built to organize publicly released Central and State government recruitment notices, syllabus outlines, and exam dates.{' '}
              <strong>
                This portal is NOT affiliated with, authorized by, or an official agency of the Government of India, UPSC, SSC, RRB, IBPS, State PSCs, or any ministry.
              </strong>{' '}
              Always verify critical eligibility rules, fees, and deadlines directly on the official recruiting website before applying.
            </p>
          </div>
        </div>

        {/* 4 Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand & Purpose */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs">
                {SITE_CONFIG.shortBrand}
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                Sarkari <span className="text-blue-400">Job Hub</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Student-first Indian government job discovery and exam preparation guides. Clear eligibility tables, direct official notification PDFs, and state-wise career roadmaps across India.
            </p>
            <div className="pt-1 text-xs text-slate-400 space-y-1.5">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <span>{SITE_CONFIG.supportEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Editorial Desk: Mon–Sat (10 AM – 6 PM IST)</span>
              </div>
            </div>
          </div>

          {/* Col 2: Major Archive Hubs */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Recruitment Hubs
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/govt-jobs" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Latest Govt Jobs 2026
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-state" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> State-Wise Recruitments
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-department" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Central Department Jobs
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-qualification/graduate" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Graduate Career Opportunities
                </Link>
              </li>
              <li>
                <Link href="/walk-in-jobs" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Walk-in Interviews &amp; Apprenticeships
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Popular Taxonomies */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Job Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/jobs-by-department/railway" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Railway Recruitment (RRB / RPF)
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-department/bank" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Banking Jobs (SBI, IBPS, RBI)
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-department/upsc" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> UPSC Civil Services &amp; Defence
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-department/ssc" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> SSC CGL, CHSL, GD &amp; MTS
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-qualification/10th-pass" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> 10th Pass Govt Jobs
                </Link>
              </li>
              <li>
                <Link href="/jobs-by-qualification/12th102" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> 12th / Intermediate Jobs
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Policies */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Trust, Legal &amp; Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> About the Portal
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Editorial &amp; Fact-Check Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Legal Disclaimer &amp; Non-Affiliation
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Privacy &amp; Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> Contact &amp; Corrections Desk
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <span className="text-slate-600">•</span> XML Sitemap
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 {SITE_CONFIG.brandName}. Built for Indian aspirants. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Official Gazette Source Links
            </span>
            <Link href="/editorial-policy" className="hover:text-slate-300">
              Editorial Standards
            </Link>
            <Link href="/terms-and-conditions" className="hover:text-slate-300">
              Terms
            </Link>
            <Link href="/login" className="hover:text-slate-300">
              Staff Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
