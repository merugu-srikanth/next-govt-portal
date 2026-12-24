import AlertsLine from '@/components/app/AlertsLine';
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, FileText, Layers, Search } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import OrgTile from '@/components/app/OrgTile';
import SaveButton from '@/components/app/SaveButton';
import { siteSearch } from '@/lib/site-search';

export const dynamic = 'force-dynamic';

// Search result pages are for visitors only, never for the search engine index
export const metadata: Metadata = {
  title: 'Search Govt Jobs, Admit Cards & Results',
  robots: { index: false, follow: true }
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q || '').trim();
  const { jobs, sections } = await siteSearch(query, 200);
  const total = jobs.length + sections.length;

  return (
    <div className="min-h-screen flex flex-col text-slate-900" style={{ backgroundColor: 'var(--bg-page, #f4f7fb)' }}>
      <Header searchQuery={query} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        <Breadcrumbs items={[{ label: 'Search' }]} />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <form action="/search" method="get" className="flex gap-2" role="search">
            <label htmlFor="site-search" className="sr-only">Search the site</label>
            <input
              id="site-search"
              name="q"
              defaultValue={query}
              placeholder="Job title, organisation, state, exam, admit card, result..."
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            />
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
              <Search className="w-4 h-4" /> Search
            </button>
          </form>
          <h1 className="mt-4 text-xl sm:text-2xl font-black tracking-tight">
            {query ? <>Results for &ldquo;{query}&rdquo;</> : 'Search the site'}
          </h1>
          {query && (
            <p className="mt-1 text-sm text-slate-600">
              {total ? `${jobs.length} notification${jobs.length === 1 ? '' : 's'} and ${sections.length} section${sections.length === 1 ? '' : 's'} found.` : 'Nothing matched every word. Try fewer or different words, for example the post name or the organisation.'}
            </p>
          )}
          {query && !total && <AlertsLine />}
        </section>

        {sections.length > 0 && (
          <section aria-labelledby="sections" className="space-y-3">
            <h2 id="sections" className="flex items-center gap-2 text-base font-black"><Layers className="w-4 h-4 text-blue-600" /> Pages &amp; categories</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {sections.map((s) => (
                <Link key={s.href} href={s.href} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-blue-300">
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-900 truncate">{s.label}</span>
                    <span className="text-[11px] font-semibold text-slate-500">{s.kind}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {jobs.length > 0 && (
          <section aria-labelledby="notifications" className="space-y-3">
            <h2 id="notifications" className="flex items-center gap-2 text-base font-black"><FileText className="w-4 h-4 text-blue-600" /> Notifications ({jobs.length})</h2>
            <ul className="space-y-2">
              {jobs.map((j) => (
                <li key={j.id} className="relative">
                  <Link href={`/jobs/${j.slug}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 pr-14 sm:p-4 sm:pr-16 hover:border-blue-300">
                    <OrgTile department={j.department} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm sm:text-[15px] font-bold text-slate-900">{j.title}</span>
                      <span className="block text-xs text-slate-500 truncate">{j.organization} • {j.department}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                        {j.status && (
                          <span className={`rounded px-1.5 py-0.5 font-bold ${j.status === 'Closed' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}>{j.status}</span>
                        )}
                        {j.totalVacancies ? <span className="rounded bg-blue-50 px-1.5 py-0.5 font-bold text-blue-700">{j.totalVacancies.toLocaleString('en-IN')} Post{j.totalVacancies === 1 ? '' : 's'}</span> : null}
                        {j.updates.map((u) => (
                          <span key={u} className="rounded bg-amber-50 px-1.5 py-0.5 font-bold text-amber-800">{u}</span>
                        ))}
                        {j.lastDateToApply && <span className="text-slate-500">Last date: {j.lastDateToApply}</span>}
                        {j.posted && <span className="text-slate-400">Posted {j.posted}{j.updated ? ` • Updated ${j.updated}` : ''}</span>}
                      </span>
                    </span>
                  </Link>
                  <span className="absolute right-2 top-1/2 -translate-y-1/2"><SaveButton job={j} /></span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
