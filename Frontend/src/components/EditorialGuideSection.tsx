'use client';

import React, { useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { useSiteSettings } from './SiteSettingsProvider';

export interface EditorialSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface EditorialFaq {
  question: string;
  answer: string;
}

export interface EditorialGuideData {
  eyebrow: string;
  mainHeading: string;
  quickAnswerTitle: string;
  quickAnswer: string;
  lastReviewed: string;
  keywords: string[];
  sections: EditorialSection[];
  checklistTitle: string;
  checklist: string[];
  faqs: EditorialFaq[];
}

interface EditorialGuideSectionProps {
  guide: EditorialGuideData;
  includeFaqs?: boolean;
}

export default function EditorialGuideSection({
  guide,
  includeFaqs = true
}: EditorialGuideSectionProps) {
  const { settings } = useSiteSettings();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      aria-label={guide.mainHeading}
      className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 lg:p-10 space-y-8"
    >
      {/* Editorial Header + Byline (E-E-A-T Signal) */}
      <div className="space-y-3 border-b border-slate-100 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/80">
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>{guide.eyebrow}</span>
          </span>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              By <strong className="text-slate-700">{settings.branding.editorialTeamName}</strong> • {guide.lastReviewed}
            </span>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
          {guide.mainHeading}
        </h2>

        {/* Catchy Keyword Pills */}
        {guide.keywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {guide.keywords.map((kw) => (
              <span
                key={kw}
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/70"
              >
                {kw}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* AEO / GEO Direct Answer Summary Box */}
      <div
        data-aeo-summary="true"
        className="rounded-2xl bg-gradient-to-br from-blue-50 via-sky-50/70 to-emerald-50/40 border border-blue-200/90 p-5 sm:p-6 space-y-2"
      >
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-800">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>{guide.quickAnswerTitle}</span>
        </div>
        <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed font-medium">
          {guide.quickAnswer}
        </p>
      </div>

      {/* Long-Form Humanized Sections */}
      <div className="space-y-8">
        {guide.sections.map((section, idx) => (
          <div key={idx} className="space-y-3.5">
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              {section.heading}
            </h3>

            <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {section.paragraphs.map((para, pIdx) => (
                <p key={pIdx}>{para}</p>
              ))}
            </div>

            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pt-1 pl-1">
                {section.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.tip && (
              <div className="mt-3 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="font-bold">Aspirant Pro Tip:</strong> {section.tip}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Actionable Preparation & Verification Checklist */}
      {guide.checklist.length > 0 && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-5 sm:p-6 space-y-3">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            {guide.checklistTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {guide.checklist.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 bg-white p-3 rounded-xl border border-slate-200/70 text-xs sm:text-sm text-slate-700"
              >
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-snug">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQ Accordion */}
      {includeFaqs && guide.faqs.length > 0 && (
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg sm:text-xl font-black text-slate-900">
              Frequently Asked Questions
            </h3>
          </div>
          <div className="space-y-2.5">
            {guide.faqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 bg-slate-50/70 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <span className="font-bold text-slate-900 text-xs sm:text-sm leading-snug">
                      {faq.question}
                    </span>
                    <span className="p-1 rounded-full bg-white shadow-2xs shrink-0 text-slate-600">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-4 py-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed bg-white border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
