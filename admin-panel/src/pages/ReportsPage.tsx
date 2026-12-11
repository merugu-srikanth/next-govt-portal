import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  CalendarPlus,
  Clock,
  Eye,
  Hourglass,
  Radio,
  RefreshCw,
  RotateCcw,
  Rocket,
  Users,
  ExternalLink,
  Bot
} from 'lucide-react';
import { jobService } from '../services/job.service';
import type { JobReport } from '../types/report';
import { CHART, DailyBars, DailyLine, Donut, HBars, KpiCard, Legend, Panel } from '../components/charts';
import { SITE_URL } from '../config';

const ORIGIN_LABEL: Record<string, string> = { manual: 'Added by hand', bulk: 'Bulk upload', 'ai-scraper': 'AI scraper' };
const fmt = (n: number) => n.toLocaleString('en-IN');

export const ReportsPage: React.FC = () => {
  const [days, setDays] = useState(30);
  const [department, setDepartment] = useState('');
  const [state, setState] = useState('');
  const [origin, setOrigin] = useState('');
  const [report, setReport] = useState<JobReport | null>(null);
  const [lists, setLists] = useState<{ departments: string[]; states: string[] }>({ departments: [], states: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [metric, setMetric] = useState<'jobs' | 'vacancies'>('jobs');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await jobService.getReport({ days, department, state, origin });
      setReport(res.data);
      // Keep the full choice lists from the unfiltered report
      if (!department && !state && !origin) setLists({ departments: res.data.departments, states: res.data.states });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, department, state, origin]);

  const filtered = Boolean(department || state || origin);
  const r = report;
  const sumDaily = (key: 'added' | 'published') => (r ? r.daily.reduce((s, d) => s + d[key], 0) : 0);

  return (
    <div className="space-y-5">
      {/* Header + filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight inline-flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" /> Jobs Reports
          </h2>
          <p className="text-xs text-slate-500">
            Real numbers from the portal database{r ? ` · updated ${new Date(r.generatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : ''}. Click a bar to filter the whole page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200 text-xs font-bold">
            {[7, 14, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${days === d ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {d} days
              </button>
            ))}
          </div>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white max-w-[170px]">
            <option value="">All departments</option>
            {lists.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select value={state} onChange={(e) => setState(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white max-w-[170px]">
            <option value="">All states</option>
            {lists.states.filter((s) => s !== 'Not set').map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select value={origin} onChange={(e) => setOrigin(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white">
            <option value="">All sources</option>
            {Object.entries(ORIGIN_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setDepartment('');
                setState('');
                setOrigin('');
              }}
              className="px-3 py-2 text-xs font-bold rounded-xl text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          )}
          <button
            type="button"
            onClick={load}
            title="Reload"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-slate-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {filtered && (
        <div className="flex flex-wrap gap-2 text-[11px]">
          {department && <Chip label={`Department: ${department}`} onClear={() => setDepartment('')} />}
          {state && <Chip label={`State: ${state}`} onClear={() => setState('')} />}
          {origin && <Chip label={`Source: ${ORIGIN_LABEL[origin] || origin}`} onClear={() => setOrigin('')} />}
        </div>
      )}

      {error && <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{error}</div>}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard label="Total jobs" value={r?.approval.all ?? 0} loading={!r} icon={Briefcase} tone="slate" sub={r ? `${fmt(r.approval.draft)} drafts · ${fmt(r.approval.rejected)} rejected` : undefined} />
        <KpiCard label="Live on site" value={r?.live.jobs ?? 0} loading={!r} icon={Radio} tone="green" sub={r ? `${fmt(r.live.open)} open · ${fmt(r.live.upcoming)} upcoming · ${fmt(r.live.closed)} closed` : undefined} />
        <KpiCard label="Waiting review" value={r?.approval.pending ?? 0} loading={!r} icon={Hourglass} tone="amber" sub={r ? `${fmt(r.activity.aiPending)} from AI · ${fmt(r.activity.incomingUpdates)} updates waiting` : undefined} />
        <KpiCard label="Live posts (vacancies)" value={r?.live.vacancies ?? 0} loading={!r} icon={Users} tone="cyan" sub={r ? `${fmt(r.live.openVacancies)} in open jobs` : undefined} />
        <KpiCard label="Added today" value={r?.activity.addedToday ?? 0} loading={!r} icon={CalendarPlus} tone="blue" sub={r ? `${fmt(r.activity.vacanciesAddedToday)} posts · yesterday ${fmt(r.activity.addedYesterday)}` : undefined} />
        <KpiCard label="Published today" value={r?.activity.publishedToday ?? 0} loading={!r} icon={Rocket} tone="violet" sub={r ? `yesterday ${fmt(r.activity.publishedYesterday)} · 7 days ${fmt(r.activity.publishedThisWeek)}` : undefined} />
        <KpiCard label="Closing in 7 days" value={r?.live.closingIn7 ?? 0} loading={!r} icon={Clock} tone="rose" sub={r ? `${fmt(r.deadlines.today)} close today` : undefined} />
        <KpiCard label="Site visits today" value={r?.views.siteToday ?? 0} loading={!r} icon={Eye} tone="cyan" sub={r ? `${fmt(r.views.siteInPeriod)} in ${r.days} days · ${fmt(r.views.siteTotal)} all time` : undefined} />
      </div>

      {/* Activity over time */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Panel
          className="xl:col-span-2"
          title={`Jobs added and published, last ${days} days`}
          subtitle="Added = first saved in the panel (any source). Published = approved and live."
          right={
            <Legend
              items={[
                { label: 'Added', color: CHART.blue, value: sumDaily('added') },
                { label: 'Published', color: CHART.green, value: sumDaily('published') }
              ]}
            />
          }
        >
          {r ? (
            <DailyBars
              data={r.daily}
              series={[
                { key: 'added', label: 'Added', color: CHART.blue },
                { key: 'published', label: 'Published', color: CHART.green }
              ]}
            />
          ) : (
            <Skeleton h={220} />
          )}
        </Panel>

        <Panel title="Approval status" subtitle="Every job in the panel">
          {r ? (
            <Donut
              center="JOBS"
              segments={[
                { label: 'Live', value: r.approval.approved, color: CHART.green },
                { label: 'Waiting review', value: r.approval.pending, color: CHART.amber },
                { label: 'Draft', value: r.approval.draft, color: CHART.slate },
                { label: 'Rejected', value: r.approval.rejected, color: CHART.rose }
              ]}
            />
          ) : (
            <Skeleton h={160} />
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Panel className="xl:col-span-2" title={`Visits per day, last ${days} days`} subtitle="Real visitors on the public website (bots and refreshes not counted)">
          {r ? <DailyLine data={r.daily} valueKey="siteViews" color={CHART.cyan} /> : <Skeleton h={160} />}
        </Panel>
        <Panel title="Where jobs come from" subtitle="Click to filter by source">
          {r ? (
            <HBars
              rows={r.byOrigin.map((o) => ({ ...o, name: ORIGIN_LABEL[o.name] || o.name }))}
              color={CHART.violet}
              selected={origin ? ORIGIN_LABEL[origin] : undefined}
              onSelect={(name) => {
                const key = Object.entries(ORIGIN_LABEL).find(([, v]) => v === name)?.[0] || '';
                setOrigin(origin === key ? '' : key);
              }}
            />
          ) : (
            <Skeleton h={120} />
          )}
        </Panel>
      </div>

      {/* Breakdowns */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-slate-900">Live jobs by category</h3>
        <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200 text-[11px] font-bold">
          {(['jobs', 'vacancies'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={`px-3 py-1 rounded-lg cursor-pointer ${metric === m ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
            >
              {m === 'jobs' ? 'By jobs' : 'By posts'}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Panel title="Departments" subtitle="Click to filter">
          {r ? (
            <HBars
              rows={[...r.byDepartment].sort((a, b) => b[metric] - a[metric]).slice(0, 12)}
              metric={metric}
              color={CHART.blue}
              selected={department}
              onSelect={(n) => setDepartment(department === n ? '' : n)}
            />
          ) : (
            <Skeleton h={240} />
          )}
        </Panel>
        <Panel title="States (top 15)" subtitle="Click to filter">
          {r ? (
            <HBars
              rows={[...r.byState].sort((a, b) => b[metric] - a[metric])}
              metric={metric}
              color={CHART.green}
              selected={state}
              onSelect={(n) => setState(state === n ? '' : n)}
            />
          ) : (
            <Skeleton h={240} />
          )}
        </Panel>
        <Panel title="Qualifications (top 12)">
          {r ? <HBars rows={[...r.byQualification].sort((a, b) => b[metric] - a[metric])} metric={metric} color={CHART.amber} /> : <Skeleton h={240} />}
        </Panel>
      </div>

      {/* Deadlines + lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Panel title="Last dates of open jobs" subtitle="How soon open live jobs close">
          {r ? (
            <HBars
              rows={[
                { name: 'Closes today', jobs: r.deadlines.today },
                { name: 'In 1–3 days', jobs: r.deadlines.next3 },
                { name: 'In 4–7 days', jobs: r.deadlines.next7 },
                { name: 'In 8–30 days', jobs: r.deadlines.next30 },
                { name: 'Later than 30 days', jobs: r.deadlines.later },
                { name: 'No last date', jobs: r.deadlines.notSet }
              ]}
              color={CHART.rose}
            />
          ) : (
            <Skeleton h={200} />
          )}
        </Panel>

        <Panel title="Closing within 7 days" subtitle="Open live jobs, soonest first">
          {r && r.closingSoon.length ? (
            <ul className="divide-y divide-slate-100">
              {r.closingSoon.map((j) => (
                <li key={j.id} className="py-2 flex items-center gap-3 text-xs">
                  <span
                    className={`shrink-0 w-14 text-center px-1.5 py-1 rounded-lg font-black text-[10px] ${
                      j.daysLeft === 0 ? 'bg-rose-600 text-white' : j.daysLeft <= 3 ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {j.daysLeft === 0 ? 'TODAY' : `${j.daysLeft} day${j.daysLeft === 1 ? '' : 's'}`}
                  </span>
                  <Link to={`/jobs/${j.id}/edit`} className="font-semibold text-slate-800 hover:text-blue-700 line-clamp-1">
                    {j.title}
                  </Link>
                  <span className="ml-auto text-[10px] text-slate-400 tabular-nums shrink-0">{j.vacancies ? `${fmt(j.vacancies)} posts` : 'posts n/a'}</span>
                </li>
              ))}
            </ul>
          ) : r ? (
            <p className="text-xs text-slate-400 py-6 text-center">No open job closes in the next 7 days.</p>
          ) : (
            <Skeleton h={200} />
          )}
        </Panel>

        <Panel title="Most viewed live jobs" subtitle="Last 7 days, real visitors">
          {r && r.topViewed.length ? (
            <ul className="divide-y divide-slate-100">
              {r.topViewed.map((j, i) => (
                <li key={j.id} className="py-2 flex items-center gap-3 text-xs">
                  <span className="w-5 text-center font-black text-slate-400">{i + 1}</span>
                  <a href={`${SITE_URL}/jobs/${j.slug}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-800 hover:text-blue-700 line-clamp-1 inline-flex items-center gap-1">
                    {j.title}
                    <ExternalLink className="w-3 h-3 shrink-0 text-slate-400" />
                  </a>
                  <span className="ml-auto shrink-0 text-right tabular-nums">
                    <strong className="text-slate-900">{fmt(j.last7)}</strong>
                    <span className="block text-[10px] text-slate-400">{fmt(j.total)} total</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : r ? (
            <p className="text-xs text-slate-400 py-6 text-center">No job views recorded yet.</p>
          ) : (
            <Skeleton h={200} />
          )}
        </Panel>
      </div>

      <Panel title="Recently added" subtitle="Newest jobs in the panel, any status" right={<Link to="/jobs" className="text-xs font-bold text-blue-700 hover:underline">Open Jobs →</Link>}>
        {r ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-[10px] uppercase tracking-wide text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="text-left py-2 pr-3">Job</th>
                  <th className="text-left py-2 pr-3">Added</th>
                  <th className="text-left py-2 pr-3">Source</th>
                  <th className="text-left py-2 pr-3">Status</th>
                  <th className="text-right py-2">Posts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {r.recent.map((j) => (
                  <tr key={j.id}>
                    <td className="py-2 pr-3">
                      <Link to={`/jobs/${j.id}/edit`} className="font-semibold text-slate-800 hover:text-blue-700 line-clamp-1">
                        {j.title}
                      </Link>
                    </td>
                    <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">
                      {j.addedAt ? new Date(j.addedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }) : '—'}
                    </td>
                    <td className="py-2 pr-3">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600">
                        {j.origin === 'ai-scraper' && <Bot className="w-3 h-3 text-violet-600" />}
                        {ORIGIN_LABEL[j.origin] || j.origin}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <StatusPill s={j.approvalStatus} />
                    </td>
                    <td className="py-2 text-right tabular-nums font-bold text-slate-800">{fmt(j.vacancies)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Skeleton h={180} />
        )}
      </Panel>
    </div>
  );
};

const Chip: React.FC<{ label: string; onClear: () => void }> = ({ label, onClear }) => (
  <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold">
    {label}
    <button type="button" onClick={onClear} className="w-4 h-4 rounded-full hover:bg-indigo-200 leading-none cursor-pointer" aria-label={`Remove ${label}`}>
      ×
    </button>
  </span>
);

const StatusPill: React.FC<{ s: string }> = ({ s }) => {
  const map: Record<string, string> = {
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    draft: 'bg-slate-100 text-slate-700 border-slate-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200'
  };
  const label: Record<string, string> = { approved: 'Live', pending: 'Waiting review', draft: 'Draft', rejected: 'Rejected' };
  return <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${map[s] || map.draft}`}>{label[s] || s}</span>;
};

const Skeleton: React.FC<{ h: number }> = ({ h }) => <div className="w-full rounded-xl bg-slate-100 animate-pulse" style={{ height: h }} />;
