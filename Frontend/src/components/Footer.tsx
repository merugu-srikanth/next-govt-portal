'use client';

import React from 'react';
import Link from 'next/link';
import { ConsentSettingsLink } from './ConsentBanner';
import PageFeedback from './PageFeedback';
import SocialLinks from './SocialLinks';
import { ShieldAlert, CheckCircle2, Mail, Clock, BellRing } from 'lucide-react';
import { useSiteSettings } from './SiteSettingsProvider';
import { withProgramLinks } from '@/lib/programs';
import { buildFooterCategories, keepLinksWithData } from '@/lib/footer-categories';

/** feedback=false when the page shows "Was this page helpful?" itself (job pages show it above Similar jobs). */
export default function Footer({ feedback = true }: { feedback?: boolean } = {}) {
  const { settings, taxonomies } = useSiteSettings();
  const { branding, theme, footer } = settings;
  // Only sections that have published jobs; categories follow the data automatically.
  const hubLinks = keepLinksWithData(withProgramLinks(footer.hubLinks), taxonomies);
  const autoCategories = buildFooterCategories(taxonomies);
  const categoryLinks = taxonomies ? autoCategories : footer.categoryLinks;

  return (
    <>
    {feedback && <PageFeedback />}
    <footer
      className="text-slate-300 border-t border-slate-800 pt-8 pb-8 no-print w-full shrink-0"
      style={{ backgroundColor: theme.footerBg || '#0f172a' }}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 mb-8 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1 text-xs leading-relaxed text-slate-300">
            <p className="font-bold text-amber-300 text-sm">
              {footer.disclaimerTitle}
            </p>
            <p>
              {branding.brandName} {footer.disclaimerText}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {branding.logoUrl ? (
                <img
                  src={branding.logoUrl.replace('/brand/icon-512.png', '/brand/icon-192.png')}
                  alt={branding.brandName}
                  className="w-8 h-8 rounded-lg object-contain bg-white p-0.5"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-black text-xs"
                  style={{ backgroundColor: theme.primaryBlue || '#1d4ed8' }}
                >
                  {branding.shortBrand}
                </div>
              )}
              <span className="font-bold text-xl text-white tracking-tight">
                {branding.brandName}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {footer.brandDescription}
            </p>
            <div className="pt-1 text-xs text-slate-400 space-y-1.5">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <span>{branding.supportEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Job updates: {branding.editorialHours}</span>
              </div>
            </div>
            <Link
              href="/job-alerts"
              className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold transition"
            >
              <BellRing className="w-3.5 h-3.5" /> Get Free Job Alerts
            </Link>
            <SocialLinks title="Follow us" />
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Recruitment Hubs
            </h2>
            <ul className="space-y-2 text-xs">
              {hubLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-blue-400 transition flex items-center gap-1.5">
                    <span className="text-slate-600">•</span> {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {categoryLinks.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Job Categories
            </h2>
            <ul className="space-y-2 text-xs">
              {categoryLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-blue-400 transition flex items-center gap-1.5">
                    <span className="text-slate-600">•</span> {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          )}

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Trust, Legal &amp; Policies
            </h2>
            <ul className="space-y-2 text-xs">
              {footer.policyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-blue-400 transition flex items-center gap-1.5">
                    <span className="text-slate-600">•</span> {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 {branding.brandName}. {footer.copyrightText}</p>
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
            <ConsentSettingsLink className="hover:text-slate-300" />
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}
