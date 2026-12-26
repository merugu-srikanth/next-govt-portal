import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  Upload,
  Check,
  XCircle,
  Clock,
  BellRing, Eye, Briefcase, Radio, FilePen, CalendarPlus, Rocket, Hourglass, Users, BarChart3, RotateCcw, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDebounced, useLive } from '../lib/use-live';
import { TableRowsSkeleton } from '../components/skeletons';
import { KpiCard } from '../components/charts';
import { jobService } from '../services/job.service';
import { ApprovalStatus, JobNotification } from '../types';
import { integrationService } from '../services/integration.service';
import { SITE_URL } from '../config';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { BulkUploadModal } from '../components/BulkUploadModal';
import { SeoFilter } from '../components/SeoFilter';
import { ReviewBadges } from '../components/ReviewBadges';
import { ScheduleBadge } from '../components/SchedulePicker';
import { ExcelButton } from '../components/ExcelButton';
import { ExcelImportButton } from '../components/ExcelImportButton';
import { useAuth } from '../context/AuthContext';
import { exportJobs } from '../lib/exports';
import { SendAlertsModal } from '../components/SendAlertsModal';
import { confirmDialog, promptDialog } from '../components/Dialogs';

export const JobsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const departments = useLive(() => integrationService.getMasters()).data?.departments || [];

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [department, setDepartment] = useState('All Departments');
  const [status, setStatus] = useState('All');
  const [approvalFilter, setApprovalFilter] = useState<ApprovalStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [posts, setPosts] = useState(''); // '' = any number of posts
  const [sortBy, setSortBy] = useState(''); // '' = newest first
  const [origin, setOrigin] = useState(''); // '' = every source
  const [program, setProgram] = useState(''); // '' = every type
  const [stateFilter, setStateFilter] = useState('');
  const [added, setAdded] = useState(''); // '' = any time
  const [seo, setSeo] = useState(''); // '' = any SEO score
  const { data: report, reload: loadReport } = useLive(() => jobService.getReport({ days: 7 }));
  const { user } = useAuth();
  const isSuper = user?.role === 'superadmin';
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // Selection for bulk approve/reject
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [alertJobIds, setAlertJobIds] = useState<string[] | null>(null);

  // Modals
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobNotification | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('action') === 'new') navigate('/jobs/new', { replace: true });
  }, [searchParams, navigate]);

  const search = useDebounced(searchQuery.trim());
  const baseFilters = () => ({
    query: search || undefined,
    department: department === 'All Departments' ? undefined : department,
    status: status === 'All' ? undefined : status,
    approvalStatus: approvalFilter,
    origin: origin || undefined,
    program: program || undefined,
    state: stateFilter || undefined,
    added: added || undefined,
    seo: seo || undefined
  });
  const activeFilters = [searchQuery.trim(), department !== 'All Departments', status !== 'All', posts !== '', origin, program, stateFilter, added, seo].filter(Boolean).length;
  const clearFilters = () => {
    setSearchQuery('');
    setDepartment('All Departments');
    setStatus('All');
    setPosts('');
    setOrigin('');
    setProgram('');
    setStateFilter('');
    setAdded('');
    setSeo('');
    setCurrentPage(1);
  };

  // Choices for the Posts dropdown: only the numbers the current list really has
  const { data: postCountData, reload: loadPostCounts } = useLive(() => jobService.getVacancyCounts(baseFilters()), JSON.stringify(baseFilters()));
  const postCounts = postCountData || [];
  const seoCountFilters = { ...baseFilters(), seo: undefined, vacancies: posts === '' ? undefined : Number(posts) };
  const { data: seoCounts, reload: loadSeoCounts } = useLive(() => jobService.getSeoCounts(seoCountFilters), `seo${JSON.stringify(seoCountFilters)}`);

  const listFilters = {
    ...baseFilters(),
    vacancies: posts === '' ? undefined : Number(posts),
    sortBy: sortBy || undefined,
    page: currentPage,
    limit: 12
  };
  const listKey = JSON.stringify(listFilters);
  const { data: jobData, meta, loading, refreshing, error: loadError, reload: loadJobs, change } = useLive(() => jobService.getJobs(listFilters), listKey);
  const jobs = jobData || [];
  useEffect(() => setSelectedIds([]), [listKey]);

  /** Fresh list and numbers in the background; what is on screen stays until they arrive. */
  const fetchJobs = () => {
    setSelectedIds([]);
    void loadJobs();
    void loadReport();
    void loadPostCounts();
    void loadSeoCounts();
  };

  /** Shows the result of an action at once: new badge, or the row leaves a tab it no longer belongs to. */
  const showStatus = (ids: string[], next: ApprovalStatus) => {
    const stays = approvalFilter === 'all' || approvalFilter === next;
    const gone = stays ? 0 : jobs.filter((j) => ids.includes(j.id)).length;
    return change(
      (list) => (stays ? list.map((j) => (ids.includes(j.id) ? { ...j, approvalStatus: next, scheduledAt: undefined } : j)) : list.filter((j) => !ids.includes(j.id))),
      (m) => ({ ...m, totalItems: Math.max(0, m.totalItems - gone) })
    );
  };
  const showDeleted = (ids: string[]) =>
    change((list) => list.filter((j) => !ids.includes(j.id)), (m) => ({ ...m, totalItems: Math.max(0, m.totalItems - ids.length) }));

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleEdit = (job: JobNotification) => navigate(`/jobs/${job.id}/edit`);

  const handleApproval = async (id: string, nextStatus: ApprovalStatus) => {
    const undo = showStatus([id], nextStatus);
    try {
      await jobService.updateApproval(id, nextStatus);
      showToast(`Job ${nextStatus} successfully`);
      fetchJobs();
    } catch (err) {
      undo();
      showToast(err instanceof Error ? err.message : 'Failed');
    }
  };

  const handleBulkApproval = async (nextStatus: ApprovalStatus) => {
    if (selectedIds.length === 0) return;
    if (selectedIds.length > jobs.length && !(await confirmDialog({ title: `${nextStatus === 'approved' ? 'Approve' : 'Reject'} all ${selectedIds.length} selected jobs?`, message: 'This includes jobs on other pages.', confirmText: nextStatus === 'approved' ? 'Approve all' : 'Reject all', tone: nextStatus === 'approved' ? 'success' : 'danger' }))) return;
    const undo = showStatus(selectedIds, nextStatus);
    try {
      const res = await jobService.bulkUpdateApproval(selectedIds, nextStatus);
      showToast(res.message || 'Done');
      fetchJobs();
    } catch (err) {
      undo();
      showToast(err instanceof Error ? err.message : 'Failed');
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    const typed = await promptDialog({ title: `Permanently delete ${selectedIds.length} selected job(s)?`, message: 'This cannot be undone. Live jobs disappear from the website. Type DELETE to confirm.', match: 'DELETE', confirmText: 'Delete', tone: 'danger' });
    if (typed?.trim().toUpperCase() !== 'DELETE') return;
    setBulkDeleting(true);
    const undo = showDeleted(selectedIds);
    try {
      const res = await jobService.bulkDeleteJobs(selectedIds);
      showToast(res.message || `Deleted ${res.data?.count ?? 0} jobs`);
      setSelectedIds([]);
      fetchJobs();
    } catch (err) {
      undo();
      showToast(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleBulkUpload = async (items: Array<Record<string, unknown>>) => {
    const res = await jobService.bulkCreateJobs(items);
    const count = res.data?.count || items.length;
    showToast(`Uploaded ${count} jobs to Pending Approval queue`);
    setApprovalFilter('pending');
    setCurrentPage(1);
    fetchJobs();
    return count;
  };

  const handleDeleteConfirm = async () => {
    if (!jobToDelete) return;
    setDeleteLoading(true);
    try {
      await jobService.deleteJob(jobToDelete.id);
      showToast(`Deleted ${jobToDelete.title}`);
      setJobToDelete(null);
      showDeleted([jobToDelete.id]);
      fetchJobs();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  /** Every job matching the current tab, search and filters, across all pages. */
  const [selectingAll, setSelectingAll] = useState(false);
  const selectAllMatching = async () => {
    setSelectingAll(true);
    try {
      // The API returns at most 500 per page
      const ids: string[] = [];
      for (let page = 1; page <= 20; page++) {
        const res = await jobService.getJobs({
          ...baseFilters(),
          vacancies: posts === '' ? undefined : Number(posts),
          page,
          limit: 500
        });
        ids.push(...res.data.map((j) => j.id));
        if (!res.meta || page >= res.meta.totalPages) break;
      }
      setSelectedIds(ids);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not select all jobs');
    } finally {
      setSelectingAll(false);
    }
  };
  const onThisPageOnly = selectedIds.length === jobs.length && jobs.length > 0 && jobs.every((j) => selectedIds.includes(j.id)) && (meta?.totalItems ?? 0) > jobs.length;

  const toggleSelectAll = () => {
    if (jobs.length > 0 && jobs.every((j) => selectedIds.includes(j.id))) {
      setSelectedIds([]);
    } else {
      setSelectedIds(jobs.map((j) => j.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const renderApprovalBadge = (appStatus?: ApprovalStatus) => {
    const s = appStatus || 'approved';
    if (s === 'draft') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
          Draft
        </span>
      );
    }
    if (s === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          Approved (Live)
        </span>
      );
    }
    if (s === 'pending') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3 h-3" />
          Pending Approval
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3 h-3" />
        Rejected
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 text-white text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Recruitments Management (Single &amp; Bulk)
          </h2>
          <p className="text-xs text-slate-500">
            Only approved jobs are public. Editing a live job keeps the approved version online until you publish the edit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExcelButton
            title="All jobs matching the filters above (every page), with every field"
            onExport={() =>
              exportJobs({ ...baseFilters(), vacancies: posts === '' ? undefined : Number(posts) })
            }
          />
          <ExcelImportButton onDone={fetchJobs} />
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Bulk Upload (CSV / JSON)</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/jobs/new')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Single Job</span>
          </button>
        </div>
      </div>

      {/* Live numbers (all jobs, ignoring the filters below) */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
        <KpiCard
          label="Total jobs"
          value={report?.approval.all ?? 0}
          loading={!report}
          icon={Briefcase}
          tone="slate"
          sub="every state"
          active={approvalFilter === 'all' && activeFilters === 0}
          onClick={() => { clearFilters(); setApprovalFilter('all'); }}
        />
        <KpiCard
          label="Live on site"
          value={report?.live.jobs ?? 0}
          loading={!report}
          icon={Radio}
          tone="green"
          sub={report ? `${report.live.open.toLocaleString('en-IN')} open · ${report.live.closed} closed` : undefined}
          active={approvalFilter === 'approved'}
          onClick={() => { setApprovalFilter('approved'); setCurrentPage(1); }}
        />
        <KpiCard
          label="Waiting review"
          value={report?.approval.pending ?? 0}
          loading={!report}
          icon={Hourglass}
          tone="amber"
          sub={report ? `${report.activity.aiPending} from AI scraper` : undefined}
          active={approvalFilter === 'pending'}
          onClick={() => { setApprovalFilter('pending'); setCurrentPage(1); }}
        />
        <KpiCard
          label="Drafts"
          value={report?.approval.draft ?? 0}
          loading={!report}
          icon={FilePen}
          tone="slate"
          sub={report ? `${report.approval.rejected} rejected` : undefined}
          active={approvalFilter === 'draft'}
          onClick={() => { setApprovalFilter('draft'); setCurrentPage(1); }}
        />
        <KpiCard
          label="Added today"
          value={report?.activity.addedToday ?? 0}
          loading={!report}
          icon={CalendarPlus}
          tone="blue"
          sub={report ? `yesterday ${report.activity.addedYesterday} · 7 days ${report.activity.addedThisWeek}` : undefined}
          active={added === 'today'}
          onClick={() => { setAdded(added === 'today' ? '' : 'today'); setSortBy('recently-added'); setApprovalFilter('all'); setCurrentPage(1); }}
        />
        <KpiCard
          label="Published today"
          value={report?.activity.publishedToday ?? 0}
          loading={!report}
          icon={Rocket}
          tone="violet"
          sub={report ? `yesterday ${report.activity.publishedYesterday} · 7 days ${report.activity.publishedThisWeek}` : undefined}
        />
        <KpiCard
          label="Closing in 7 days"
          value={report?.live.closingIn7 ?? 0}
          loading={!report}
          icon={Clock}
          tone="rose"
          sub="open live jobs"
          active={sortBy === 'closing-soon'}
          onClick={() => { setApprovalFilter('approved'); setStatus('Open'); setSortBy('closing-soon'); setCurrentPage(1); }}
        />
        <KpiCard
          label="Live posts"
          value={report?.live.vacancies ?? 0}
          loading={!report}
          icon={Users}
          tone="cyan"
          sub={report ? `${report.views.siteToday.toLocaleString('en-IN')} site visits today` : undefined}
        />
      </div>

      {/* Approval Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs font-bold">
          {(['all', 'draft', 'pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setApprovalFilter(tab);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl capitalize transition cursor-pointer ${
                approvalFilter === tab
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'all' ? 'All Jobs' : tab}
              {report && (
                <span
                  className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                    approvalFilter === tab ? 'bg-white/20 text-white' : tab === 'pending' && report.approval.pending ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {report.approval[tab].toLocaleString('en-IN')}
                </span>
              )}
            </button>
          ))}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3.5 py-2 rounded-2xl text-xs">
            <span className="font-bold text-blue-900">{selectedIds.length} selected</span>
            {onThisPageOnly && (
              <button
                type="button"
                disabled={selectingAll}
                onClick={selectAllMatching}
                className="px-2 py-1 rounded-lg text-blue-700 hover:bg-blue-100 font-bold underline cursor-pointer disabled:opacity-60"
              >
                {selectingAll ? 'Selecting…' : `Select all ${meta?.totalItems}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleBulkApproval('approved')}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Approve Selected
            </button>
            <button
              type="button"
              onClick={() => handleBulkApproval('rejected')}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <XCircle className="w-3.5 h-3.5" /> Reject Selected
            </button>
            <button
              type="button"
              onClick={() => setAlertJobIds([...selectedIds])}
              className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <BellRing className="w-3.5 h-3.5" /> Send to Users
            </button>
            {isSuper && (
              <button
                type="button"
                disabled={bulkDeleting}
                onClick={handleBulkDelete}
                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-black text-white font-bold cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" /> {bulkDeleting ? 'Deleting…' : 'Delete Selected'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search / Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by title, organization, or post..."
            className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
          >
            {['All Departments', ...departments].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Job Statuses</option>
          <option value="Open">Open</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={posts}
          onChange={(e) => {
            setPosts(e.target.value);
            setCurrentPage(1);
          }}
          title="Number of posts / vacancies"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All post counts</option>
          {postCounts.map((c) => (
            <option key={c.vacancies} value={String(c.vacancies)}>
              {c.vacancies === 0 ? 'Posts not stated' : `${c.vacancies.toLocaleString('en-IN')} post${c.vacancies === 1 ? '' : 's'}`} ({c.jobs} job{c.jobs === 1 ? '' : 's'})
            </option>
          ))}
          {posts !== '' && !postCounts.some((c) => String(c.vacancies) === posts) && <option value={posts}>{posts} posts</option>}
        </select>

        <select
          aria-label="Job type"
          value={program}
          onChange={(e) => {
            setProgram(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All types</option>
          <option value="regular">Regular jobs</option>
          <option value="internship">Internships</option>
          <option value="apprenticeship">Apprenticeships</option>
          <option value="walk-in">Walk-in jobs</option>
        </select>

        <select
          value={origin}
          onChange={(e) => {
            setOrigin(e.target.value);
            setCurrentPage(1);
          }}
          title="Where the job came from"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All sources</option>
          {(['manual', 'bulk', 'ai-scraper'] as const).map((o) => {
            const n = report?.byOrigin.find((r) => r.name === o)?.jobs;
            return (
              <option key={o} value={o}>
                {o === 'manual' ? 'Added by hand' : o === 'bulk' ? 'Bulk upload' : 'AI scraper'}
                {n !== undefined ? ` (${n})` : ''}
              </option>
            );
          })}
        </select>

        <select
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setCurrentPage(1);
          }}
          title="State"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 max-w-[180px]"
        >
          <option value="">All states</option>
          {(report?.states || []).filter((s) => s !== 'Not set').map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={added}
          onChange={(e) => {
            setAdded(e.target.value);
            setCurrentPage(1);
          }}
          title="When the job was added"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Added: any time</option>
          <option value="today">Added today</option>
          <option value="yesterday">Since yesterday</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>

        <SeoFilter
          counts={seoCounts || []}
          value={seo}
          onChange={(v) => {
            setSeo(v);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setCurrentPage(1);
          }}
          title="Sort jobs"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Newest notification first</option>
          <option value="recently-added">Recently added</option>
          <option value="popular-today">Most viewed today</option>
          <option value="popular-week">Most viewed (7 days)</option>
          <option value="popular">Most viewed (all time)</option>
          <option value="closing-soon">Closing soon</option>
          <option value="vacancies-desc">Most posts</option>
        </select>

        {activeFilters > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="px-3 py-2 text-xs font-bold rounded-xl text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear {activeFilters} filter{activeFilters === 1 ? '' : 's'}
          </button>
        )}
        <Link
          to="/reports"
          className="ml-auto px-3 py-2 text-xs font-bold rounded-xl text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 inline-flex items-center gap-1.5"
        >
          <BarChart3 className="w-3.5 h-3.5" /> Reports &amp; charts
        </Link>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-4 w-8">
                  <input
                    type="checkbox"
                    checked={jobs.length > 0 && jobs.every((j) => selectedIds.includes(j.id))}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300"
                  />
                </th>
                <th className="py-3.5 px-4">Recruitment Title &amp; SEO</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Vacancies</th>
                <th className="py-3.5 px-4">Views</th>
                <th className="py-3.5 px-4">Approval Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-slate-100 transition-opacity ${refreshing && !loading ? 'opacity-90' : ''}`}>
              {loading ? (
                <TableRowsSkeleton cols={7} checkbox />
              ) : jobs.length > 0 ? (
                jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(job.id)}
                        onChange={() => toggleSelect(job.id)}
                        className="rounded border-slate-300"
                      />
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-bold text-slate-900 line-clamp-1">{job.title}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{job.organization}</p>
                      <p className="text-[10px] text-blue-600 font-mono truncate">/{job.slug}</p>
                      <p className="mt-0.5 text-[10px] text-slate-500 inline-flex items-center gap-1.5">
                        <span title="When this job was added">Added {formatAdded(job)}</span>
                        <span
                          className={`px-1.5 rounded font-bold ${
                            job.origin === 'ai-scraper' ? 'bg-violet-50 text-violet-700' : job.origin === 'bulk' ? 'bg-cyan-50 text-cyan-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {job.origin === 'ai-scraper' ? <span className="inline-flex items-center gap-0.5"><Bot className="w-3 h-3" />AI</span> : job.origin === 'bulk' ? 'Bulk' : 'Manual'}
                        </span>
                      </p>
                      <div className="mt-1"><ReviewBadges job={job} /></div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {job.department}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">
                      {job.totalVacancies ? `${job.totalVacancies.toLocaleString('en-IN')} Post${job.totalVacancies === 1 ? '' : 's'}` : <span className="text-slate-400">Posts not stated</span>}
                      <p className="text-[10px] text-slate-400 font-medium">{job.status}</p>
                    </td>
                    <td className="py-3.5 px-4" title="Real visitors who opened this job page (bots and refreshes not counted)">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                        <Eye className="w-3.5 h-3.5 text-blue-600" />
                        {(job.pageViews?.total ?? 0).toLocaleString('en-IN')}
                      </span>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {job.pageViews?.today ?? 0} today · {job.pageViews?.last7 ?? 0} in 7d
                      </p>
                    </td>
                    <td className="py-3.5 px-4">{job.scheduledAt ? <ScheduleBadge job={job} /> : <>{renderApprovalBadge(job.approvalStatus)}<ScheduleBadge job={job} /></>}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {job.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleApproval(job.id, 'approved')}
                            title="Approve & Publish Live"
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                        )}
                        {job.approvalStatus === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleApproval(job.id, 'rejected')}
                            title="Reject"
                            className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold transition cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                        {job.approvalStatus === 'approved' && (
                          <a
                            href={`${SITE_URL}/jobs/${job.slug}?fresh=${job.approvedAt ? Date.parse(job.approvedAt) : 1}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View live on Enduser"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEdit(job)}
                          title="Edit Recruitment & SEO"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setJobToDelete(job)}
                          title="Delete Recruitment"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    {loadError || 'No recruitments match your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {meta && (
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing Page <strong className="text-slate-900">{meta.page}</strong> of{' '}
              <strong className="text-slate-900">{meta.totalPages}</strong> ({meta.totalItems.toLocaleString('en-IN')} {activeFilters || approvalFilter !== 'all' ? 'matching' : 'total'})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!meta.hasPrevPage}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={!meta.hasNextPage}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <BulkUploadModal
        isOpen={isBulkOpen}
        entityType="jobs"
        onClose={() => setIsBulkOpen(false)}
        onUpload={handleBulkUpload}
      />

      <DeleteConfirmModal
        isOpen={!!jobToDelete}
        title="Delete Recruitment"
        itemName={jobToDelete?.title || ''}
        loading={deleteLoading}
        onClose={() => setJobToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
      {alertJobIds && <SendAlertsModal jobIds={alertJobIds} onClose={() => setAlertJobIds(null)} />}
    </div>
  );
};

/** "Today 14:05", "Yesterday", or "9 Dec": when the job was first added (its id carries the time). */
function formatAdded(job: JobNotification): string {
  const m = /^job-(\d{12,14})-/.exec(job.id || '');
  const iso = m ? new Date(Number(m[1])).toISOString() : job.submittedAt;
  if (!iso) return '—';
  const d = new Date(iso);
  const day = (x: Date) => x.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const today = day(new Date());
  const yesterday = day(new Date(Date.now() - 86_400_000));
  const time = d.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  if (day(d) === today) return `today ${time}`;
  if (day(d) === yesterday) return `yesterday ${time}`;
  return d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
}
