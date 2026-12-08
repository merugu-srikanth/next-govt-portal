import React from 'react';
import { CheckCircle2, ShieldCheck, Target, Users, BookOpen, HelpCircle, Clock, Bell } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import SiteStructuredData from '@/components/SiteStructuredData';
import { CmsPageContent } from '@/types/cms';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  ShieldCheck,
  Target,
  Users,
  BookOpen,
  Clock,
  Bell
};

const THEME_MAP: Record<string, { card: string; iconBg: string }> = {
  blue: { card: 'bg-blue-50/60 border-blue-100', iconBg: 'bg-blue-600' },
  emerald: { card: 'bg-emerald-50/60 border-emerald-100', iconBg: 'bg-emerald-600' },
  amber: { card: 'bg-amber-50/60 border-amber-100', iconBg: 'bg-amber-600' },
  rose: { card: 'bg-rose-50/60 border-rose-100', iconBg: 'bg-rose-600' }
};

export default function DynamicCmsPageView({
  page,
  breadcrumbLabel
}: {
  page: CmsPageContent;
  breadcrumbLabel?: string;
}) {
  const pagePath = page.slug === 'home' ? '/' : `/${page.slug}`;

  return (
    <div className="min-h-screen flex flex-col text-slate-900" style={{ backgroundColor: 'var(--bg-page, #f4f7fb)' }}>
      <SiteStructuredData
        pageTitle={page.seo?.metaTitle || page.title}
        pageDescription={page.seo?.metaDescription || page.subtitle || ''}
        pagePath={pagePath}
        faqs={page.faqs}
      />

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: breadcrumbLabel || page.title }]} />

        <article
          className="rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8 my-4"
          style={{ backgroundColor: 'var(--bg-surface, #ffffff)' }}
        >
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <span
              className="text-xs font-bold uppercase tracking-wider inline-block"
              style={{ color: 'var(--primary-blue, #1d4ed8)' }}
            >
              {page.eyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {page.mainHeading}
            </h1>
            {page.subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {page.subtitle}
              </p>
            )}
            {page.lastReviewed && (
              <p className="text-xs text-slate-400 font-medium">{page.lastReviewed}</p>
            )}
          </div>

          {page.quickAnswer && (
            <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-1.5">
              {page.quickAnswerTitle && (
                <h2 className="font-bold text-slate-900 text-sm">{page.quickAnswerTitle}</h2>
              )}
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{page.quickAnswer}</p>
            </div>
          )}

          {page.highlightCards && page.highlightCards.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {page.highlightCards.map((card, i) => {
                const Icon = (card.icon && ICON_MAP[card.icon]) || ShieldCheck;
                const theme = THEME_MAP[card.theme || 'blue'] || THEME_MAP.blue;
                return (
                  <div key={i} className={`p-5 rounded-2xl border space-y-2 ${theme.card}`}>
                    <div className={`w-10 h-10 rounded-xl text-white flex items-center justify-center ${theme.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="font-bold text-slate-900 text-base">{card.title}</h2>
                    <p className="text-xs text-slate-600 leading-relaxed">{card.description}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-6 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            {(page.sections || []).map((sec, idx) => (
              <div key={idx} className="space-y-2.5">
                <h2 className="font-bold text-slate-900 text-lg">{sec.heading}</h2>
                {(sec.paragraphs || []).map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-1.5 pl-1">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.tip && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                    <strong>Tip:</strong> {sec.tip}
                  </div>
                )}
              </div>
            ))}
          </div>

          {page.checklist && page.checklist.length > 0 && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h2 className="font-bold text-slate-900 text-base">
                {page.checklistTitle || 'Verification Checklist'}
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {page.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {page.faqs && page.faqs.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-600" />
                <span>Frequently Asked Questions</span>
              </h2>
              <div className="space-y-3">
                {page.faqs.map((faq, fIdx) => (
                  <div key={fIdx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <h3 className="font-bold text-slate-900 text-sm">{faq.question}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}
