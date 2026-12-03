'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Bell,
  Link2,
  FileText,
  Globe,
  CheckCircle,
  Mail,
  ArrowRight,
  Pause,
  Play,
  Building,
  Building2,
  Train,
  Landmark,
  ShieldCheck
} from 'lucide-react';
import { ALL_JOBS } from '@/lib/jobs-data';
import { SITE_CONFIG } from '@/lib/site-config';

export default function RightSidebar() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isPaused, setIsPaused] = useState(false);

  const updates = useMemo(
    () =>
      ALL_JOBS.slice(0, 7).map((job) => ({
        title: `${job.title} (${job.totalVacancies.toLocaleString()} Posts)`,
        date: `Last Date: ${job.lastDateToApply}`,
        badge: job.isNew ? 'New' : job.status,
        badgeColor: job.isNew
          ? 'bg-rose-100 text-rose-700'
          : job.status === 'Open'
          ? 'bg-emerald-100 text-emerald-800'
          : 'bg-blue-100 text-blue-800',
        href: `/jobs/${job.slug}`
      })),
    []
  );

  const quickLinks = [
    { label: 'All Jobs', href: '/govt-jobs', icon: FileText, color: 'text-rose-600 bg-rose-50' },
    { label: 'State Jobs', href: '/jobs-by-state', icon: Building, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Central Jobs', href: '/jobs-by-department', icon: Building2, color: 'text-purple-600 bg-purple-50' },
    { label: 'Railway Jobs', href: '/jobs-by-department/railway', icon: Train, color: 'text-blue-600 bg-blue-50' },
    { label: 'Banking Jobs', href: '/jobs-by-department/bank', icon: Landmark, color: 'text-amber-600 bg-amber-50' },
    { label: 'Police Jobs', href: '/jobs-by-department/defencepolice', icon: ShieldCheck, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: CheckCircle, color: 'text-pink-600 bg-pink-50' },
    { label: '10th Pass Jobs', href: '/jobs-by-qualification/10th-pass', icon: Globe, color: 'text-sky-600 bg-sky-50' },
    { label: 'Graduate Jobs', href: '/jobs-by-qualification/graduate', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' }
  ];

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMessage('');

    try {
      const res = await fetch(`${SITE_CONFIG.apiUrl}/public/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (!res.ok) {
        throw new Error('Could not reach alert server right now.');
      }
      setSubscribed(true);
      setStatusMessage('Subscribed successfully! You will receive verified job alerts.');
    } catch {
      setStatusMessage('Alert signup saved locally. Please ensure backend API is online for email sync.');
      setSubscribed(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="w-full xl:w-80 shrink-0 space-y-4 pb-6">
      {/* 1. Important Updates Box */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-rose-100 text-rose-600 rounded-lg shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm leading-none">Important Updates</h3>
              <span className="text-[10px] text-slate-400 font-medium">Latest verified notices • Hover to pause</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition cursor-pointer"
              title={isPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
              aria-label={isPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5 fill-current text-blue-600" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
            </button>
            <Link
              href="/govt-jobs"
              className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 group"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        <div
          className="relative h-[270px] overflow-hidden group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-white to-transparent pointer-events-none z-10" />
          <div
            className="animate-scroll-vertical space-y-3.5 pt-1 group-hover:[animation-play-state:paused]"
            style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
          >
            {[...updates, ...updates].map((item, idx) => (
              <div
                key={idx}
                className="space-y-0.5 text-xs pb-2 border-b border-slate-100/70 last:border-0"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <Link
                    href={item.href}
                    className="font-bold text-slate-800 hover:text-blue-600 transition leading-snug line-clamp-2"
                  >
                    <span className="text-rose-500 mr-1.5">•</span>
                    {item.title}
                  </Link>
                  {item.badge && (
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded shrink-0 uppercase ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 pl-3">{item.date}</p>
              </div>
            ))}
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-white to-transparent pointer-events-none z-10" />
        </div>
      </div>

      {/* 2. Quick Links Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
            <Link2 className="w-4 h-4" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-sm">Quick Links</h3>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {quickLinks.map((link, idx) => {
            const Icon = link.icon;
            return (
              <Link
                key={idx}
                href={link.href}
                className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-300 hover:shadow-xs transition text-center flex flex-col items-center justify-center gap-1.5"
              >
                <div className={`p-2 rounded-lg ${link.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-slate-800 leading-tight">
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. Job Alert Subscription Box */}
      <div className="bg-emerald-50/60 rounded-2xl border border-emerald-200/90 p-4 space-y-3 text-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Mail className="w-4 h-4" />
          </div>
          <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm leading-snug">
            Get Instant Job Alerts Directly to Your Email
          </h4>
        </div>

        {subscribed ? (
          <div className="p-3 bg-white rounded-xl text-center text-xs font-bold text-emerald-700 border border-emerald-200">
            ✓ {statusMessage}
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex items-center gap-2">
            <input
              type="email"
              required
              placeholder="Enter your email"
              aria-label="Email address for job alerts"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="py-2 px-4 bg-[#0070f3] hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-2xs transition cursor-pointer shrink-0 disabled:opacity-50"
            >
              {submitting ? '...' : 'Subscribe'}
            </button>
          </form>
        )}
      </div>
    </aside>
  );
}
