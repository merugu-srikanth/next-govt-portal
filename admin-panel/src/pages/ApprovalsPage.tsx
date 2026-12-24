import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DuplicateWarning } from '../components/DuplicateWarning';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Briefcase,
  MapPin,
  FileText,
  Palette,
  RefreshCw,
  CheckCheck,
  ClipboardCopy
} from 'lucide-react';
import { cmsService } from '../services/cms.service';
import { jobService } from '../services/job.service';
import { stateService } from '../services/state.service';
import { settingsService } from '../services/settings.service';
import { ApprovalsQueueData } from '../types';
import { useLive } from '../lib/use-live';
import { useMore } from '../lib/use-more';
import { QueueSkeleton } from '../components/skeletons';
import { ExcelButton } from '../components/ExcelButton';
import { ExcelImportButton } from '../components/ExcelImportButton';
import { exportReviewQueue } from '../lib/exports';
import { useAuth } from '../context/AuthContext';
import { confirmDialog, promptDialog } from '../components/Dialogs';
import { ReviewBadges } from '../components/ReviewBadges';
import { ScheduleBadge } from '../components/SchedulePicker';
import { reviewPrompt } from '../lib/review-prompt';

export const ApprovalsPage: React.FC = () => {
  const { data: queue, loading, error, reload: fetchQueue, change } = useLive(() => cmsService.getApprovalsQueue());
  const [toast, setToast] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [posts, setPosts] = useState(''); // '' = any number of posts
  const { user } = useAuth();
  const isSuper = user?.role === 'superadmin';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 6000);
  };

  /** The decided items leave the queue at once, while the server saves. */
  const leaveQueue = (gone: { jobs?: string[]; states?: string[]; pages?: string[]; settings?: boolean }) => (q: ApprovalsQueueData): ApprovalsQueueData => {
    const jobs = q.pending.jobs.filter((j) => !gone.jobs?.includes(j.id));
    const states = q.pending.states.filter((s) => !gone.states?.includes(s.slug));
    const pages = q.pending.pages.filter((p) => !gone.pages?.includes(p.id));
    const settings = gone.settings ? null : q.pending.settings;
    const left = { jobs: jobs.length, states: states.length, pages: pages.length, settings: gone.settings ? 0 : q.counts.settings };
    return { ...q, pending: { jobs, states, pages, settings }, counts: { ...left, totalPending: left.jobs + left.states + left.pages + left.settings } };
  };

  /** Runs an approval action and shows what the server answered. */
  const run = async (work: () => Promise<{ message?: string }>, gone?: Parameters<typeof leaveQueue>[0], done?: string) => {
    const undo = gone ? change(leaveQueue(gone)) : undefined;
    setPicked([]);
    try {
      const res = await work();
      showToast(done || res.message || 'Done');
    } catch (err) {
      undo?.();
      showToast(err instanceof Error ? err.message : 'Failed');
    }
    await fetchQueue();
  };

  const handleApproveAll = async () => {
    if (!(await confirmDialog({ title: 'Approve and publish all pending items?', message: 'AI scraped jobs are not included.', confirmText: 'Approve all', tone: 'success' }))) return;
    run(() => cmsService.approveAllPending());
  };

  const pendingJobs = queue?.pending.jobs || [];
  const shownJobs = posts === '' ? pendingJobs : pendingJobs.filter((j) => (Number(j.totalVacancies) || 0) === Number(posts));
  const { visible: visibleJobs, more: moreJobs } = useMore(shownJobs, posts);

  if (loading) return <QueueSkeleton />;
  if (!queue) return <p className="py-20 text-center text-xs text-rose-700">{error}</p>;

  const counts = queue?.counts || { totalPending: 0, jobs: 0, states: 0, pages: 0, settings: 0 };
  const pendingStates = queue?.pending.states || [];
  const pendingPages = queue?.pending.pages || [];
  const pendingSettings = queue?.pending.settings || null;
  const aiJobs = pendingJobs.filter((j) => j.origin === 'ai-scraper');
  // Posts dropdown: only the numbers the queue really has
  const postCounts = [...pendingJobs.reduce((m, j) => m.set(Number(j.totalVacancies) || 0, (m.get(Number(j.totalVacancies) || 0) || 0) + 1), new Map<number, number>())].sort((a, b) => a[0] - b[0]);
  const allShownPicked = shownJobs.length > 0 && shownJobs.every((j) => picked.includes(j.id));
  const deletePicked = async () => {
    const typed = await promptDialog({ title: `Permanently delete ${picked.length} selected job(s)?`, message: 'This cannot be undone. Type DELETE to confirm.', match: 'DELETE', confirmText: 'Delete', tone: 'danger' });
    if (typed?.trim().toUpperCase() !== 'DELETE') return;
    run(() => jobService.bulkDeleteJobs(picked), { jobs: picked });
  };
  const ownJobs = pendingJobs.filter((j) => j.origin !== 'ai-scraper' && !j.scheduledAt);

  const copyReviewPrompt = async () => {
    const chosen = picked.length ? pendingJobs.filter((j) => picked.includes(j.id)) : shownJobs.slice(0, 5);
    try {
      await navigator.clipboard.writeText(reviewPrompt(chosen, window.location.origin));
      showToast(`Prompt for ${chosen.length} job(s) copied. Paste it into Claude in Chrome.`);
    } catch {
      showToast('Could not copy. Click the page and try again.');
    }
  };
  const bulkCount = counts.totalPending - aiJobs.length;

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 text-white text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0b2545] to-[#1e3a8a] text-white p-6 rounded-3xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-200 px-2.5 py-0.5 rounded-md border border-amber-400/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Strict Enduser Publish Gate</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">
            Centralized Approvals Queue ({counts.totalPending} Pending)
          </h2>
          <p className="text-xs text-blue-100">
            Nothing appears on the Enduser website (Jobs, States, CMS Pages, Theme Colors, Logo, Favicon, or SEO) until approved here.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={copyReviewPrompt}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold cursor-pointer"
            title="Copy the review instructions for Claude in Chrome (ticked jobs, or the first 5 pending)"
          >
            <ClipboardCopy className="w-4 h-4" />
            {picked.length ? `Copy review prompt (${picked.length})` : 'Copy review prompt'}
          </button>
          <ExcelButton onExport={exportReviewQueue} title="Every pending and rejected job (all pages), states, pages and settings" />
          <ExcelImportButton onDone={fetchQueue} />
          <button
            type="button"
            onClick={fetchQueue}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Refresh Queue"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {bulkCount > 0 && (
            <button
              type="button"
              onClick={handleApproveAll}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Approve All ({bulkCount}{aiJobs.length ? ', excluding AI' : ''})</span>
            </button>
          )}
        </div>
      </div>

      {counts.totalPending === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="font-extrabold text-slate-900 text-sm">All Caught Up!</h3>
          <p className="text-xs text-slate-500">
            There are zero pending changes waiting for approval. Any new single/bulk uploads or branding edits will appear here.
          </p>
        </div>
      )}

      {/* 1. Pending Website Branding, Theme Colors, Logo, Favicon & SEO */}
      {pendingSettings && pendingSettings.pending && (
        <div className="bg-white rounded-3xl border-2 border-amber-300 p-6 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Pending Website Theme, Logo, Favicon &amp; SEO Update
                </h3>
                <p className="text-[11px] text-slate-500">
                  Submitted by {pendingSettings.updatedBy || 'admin'} • {pendingSettings.updatedAt}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => run(() => settingsService.approvePending(), { settings: true }, 'Website Branding, Colors, Logo, Favicon & SEO published live!')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Approve &amp; Go Live
              </button>
              <button
                type="button"
                onClick={() => run(() => settingsService.rejectPending('Rejected in Approvals Queue'), { settings: true }, 'Branding draft rejected')}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
              >
                Reject
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Brand &amp; Assets</p>
              <p className="font-extrabold text-slate-900">{pendingSettings.pending.branding.brandName}</p>
              <p className="text-[11px] text-slate-600 truncate">
                Logo: {pendingSettings.pending.branding.logoUrl || 'Default SVG Emblem'}
              </p>
              <p className="text-[11px] text-slate-600 truncate">
                Favicon: {pendingSettings.pending.branding.faviconUrl || '/favicon.ico'}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Theme Colors</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(pendingSettings.pending.theme).slice(0, 6).map(([k, color]) => (
                  <span key={k} className="inline-flex items-center gap-1 text-[10px] font-mono bg-white px-2 py-1 rounded border border-slate-200">
                    <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: color }} />
                    {color}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Global SEO</p>
              <p className="font-bold text-slate-800 line-clamp-1">{pendingSettings.pending.seo.defaultTitle}</p>
              <p className="text-[11px] text-slate-600 line-clamp-2">{pendingSettings.pending.seo.defaultDescription}</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Pending Jobs */}
      {pendingJobs.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <h3 className="font-extrabold text-slate-900 text-sm">
                Pending Job Notifications ({pendingJobs.length})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={posts}
                onChange={(e) => {
                  setPosts(e.target.value);
                  setPicked([]);
                }}
                title="Number of posts / vacancies"
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white"
              >
                <option value="">All post counts</option>
                {postCounts.map(([n, c]) => (
                  <option key={n} value={String(n)}>
                    {n === 0 ? 'Posts not stated' : `${n.toLocaleString('en-IN')} post${n === 1 ? '' : 's'}`} ({c} job{c === 1 ? '' : 's'})
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <input type="checkbox" checked={allShownPicked} onChange={(e) => setPicked(e.target.checked ? shownJobs.map((j) => j.id) : [])} />
                Select all shown ({shownJobs.length})
              </label>
              {aiJobs.length > 0 && (
                <button type="button" onClick={() => setPicked(shownJobs.filter((j) => j.origin === 'ai-scraper').map((j) => j.id))}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer">
                  Only AI
                </button>
              )}
              {picked.length > 0 && (
                <>
                  <button type="button" onClick={async () => (await confirmDialog({ title: `Approve and publish ${picked.length} selected job(s)?`, confirmText: 'Approve & publish', tone: 'success' })) && run(() => jobService.bulkUpdateApproval(picked, 'approved'), { jobs: picked })}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">
                    Approve selected ({picked.length})
                  </button>
                  <button type="button" onClick={async () => (await confirmDialog({ title: `Reject ${picked.length} selected job(s)?`, confirmText: 'Reject', tone: 'danger' })) && run(() => jobService.bulkUpdateApproval(picked, 'rejected', 'Rejected by admin'), { jobs: picked })}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer">
                    Reject selected
                  </button>
                  {isSuper && (
                    <button type="button" onClick={deletePicked}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer">
                      Delete selected
                    </button>
                  )}
                </>
              )}
              {ownJobs.length > 0 && (
                <button type="button" onClick={() => run(() => jobService.bulkUpdateApproval(ownJobs.map((j) => j.id), 'approved'), { jobs: ownJobs.map((j) => j.id) })}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                  Approve manual jobs ({ownJobs.length})
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {visibleJobs.map((job) => (
              <div key={job.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" aria-label={`Select ${job.title}`} checked={picked.includes(job.id)} onChange={() => setPicked((s) => (s.includes(job.id) ? s.filter((x) => x !== job.id) : [...s, job.id]))} />
                    {job.origin === 'ai-scraper' && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">AI</span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                    <span className="font-extrabold text-slate-900">{job.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {job.organization} • {job.department} • {job.totalVacancies} Posts • SEO: {job.seo?.metaTitle || 'Auto'}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1"><ReviewBadges job={job} /><ScheduleBadge job={job} /></div>
                  {job.quality?.blocking.length ? <p className="text-[11px] text-rose-600 font-semibold">{job.quality.blocking.join('; ')}</p> : null}
                  <DuplicateWarning items={job.possibleDuplicates} />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link to={`/jobs/${job.id}/edit`} className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold">Review</Link>
                  <button
                    type="button"
                    onClick={() => run(() => jobService.updateApproval(job.id, 'approved'), { jobs: [job.id] })}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => run(() => jobService.updateApproval(job.id, 'rejected', 'Rejected by admin'), { jobs: [job.id] })}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
          {moreJobs}
        </div>
      )}

      {/* 3. Pending States */}
      {pendingStates.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <h3 className="font-extrabold text-slate-900 text-sm">
                Pending States &amp; UTs ({pendingStates.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => run(() => stateService.bulkUpdateApproval(pendingStates.map((s) => s.slug), 'approved'), { states: pendingStates.map((s) => s.slug) }, `Approved ${pendingStates.length} states`)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Approve All States
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingStates.map((st) => (
              <div key={st.slug} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-extrabold text-slate-900">
                    {st.name} ({st.pscName})
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Region: {st.region} • Vacancies: {st.totalVacancies} • SEO: {st.seo?.metaTitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => run(() => stateService.updateApproval(st.slug, 'approved'), { states: [st.slug] }, `Approved state ${st.name}`)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => run(() => stateService.updateApproval(st.slug, 'rejected'), { states: [st.slug] }, `Rejected state ${st.name}`)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Pending CMS Pages */}
      {pendingPages.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <h3 className="font-extrabold text-slate-900 text-sm">
                Pending CMS Pages &amp; SEO Updates ({pendingPages.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => run(() => cmsService.bulkUpdateApproval(pendingPages.map((p) => p.id), 'approved'), { pages: pendingPages.map((p) => p.id) }, `Approved ${pendingPages.length} pages`)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Approve All Pages
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingPages.map((page) => (
              <div key={page.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-extrabold text-slate-900">
                    {page.title} <span className="font-mono text-blue-600">/{page.slug}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    SEO Title: {page.seo?.metaTitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => run(() => cmsService.updateApproval(page.id, 'approved'), { pages: [page.id] }, `Approved page /${page.slug}`)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => run(() => cmsService.updateApproval(page.id, 'rejected'), { pages: [page.id] }, `Rejected page /${page.slug}`)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
