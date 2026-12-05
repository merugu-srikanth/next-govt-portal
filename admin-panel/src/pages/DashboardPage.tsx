import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  MessageSquare,
  BellRing,
  ArrowRight,
  ExternalLink,
  Plus,
  RefreshCw,
  Building2,
  AlertTriangle
} from 'lucide-react';
import { dashboardService } from '../services/dashboard.service';
import { contactService } from '../services/contact.service';
import { DashboardStats } from '../types';
import { StatCard } from '../components/StatCard';
import { SITE_URL } from '../config';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getStats();
      setStats(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleResolveInquiry = async (id: string) => {
    try {
      await contactService.resolveInquiry(id);
      fetchStats();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading && !stats) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading admin metrics...</p>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
        <h3 className="font-bold text-rose-900 text-sm">Failed to connect to Backend API (:5000)</h3>
        <p className="text-xs text-rose-700">{error}</p>
        <button
          onClick={fetchStats}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const summary = stats?.summary;

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#0b2545] to-[#1d4ed8] text-white p-6 sm:p-7 rounded-3xl shadow-md border border-blue-900/50">
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200 bg-white/10 px-2.5 py-0.5 rounded-md inline-block">
            Portal Control Station
          </span>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Government Recruitment Control Dashboard
          </h2>
          <p className="text-xs text-blue-100 max-w-xl">
            Real-time synchronization across Central Ministries, State Public Service Commissions, and Indian Railways recruitments.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/jobs/new"
            className="px-4 py-2.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-bold text-xs shadow-md transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-blue-600" />
            <span>Publish Job</span>
          </Link>
          <button
            type="button"
            onClick={fetchStats}
            title="Refresh Metrics"
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'AI jobs to review', value: summary?.aiPending, to: '/ai-inbox' },
          { label: 'Source updates waiting', value: summary?.incomingUpdates, to: '/ai-inbox' },
          { label: 'All drafts', value: summary?.draftJobs, to: '/jobs' },
          { label: 'Expired jobs still listed', value: summary?.expiredLive, to: '/jobs' }
        ].map((c) => (
          <Link key={c.label} to={c.to} className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-blue-400">
            <p className="text-2xl font-black text-slate-900">{c.value ?? 0}</p>
            <p className="text-[11px] font-semibold text-slate-500">{c.label}</p>
          </Link>
        ))}
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Recruitments"
          value={summary?.totalJobs || 0}
          subtitle={`${summary?.approvedJobs ?? summary?.openJobs ?? 0} Approved • ${summary?.totalPendingApprovals ?? summary?.pendingJobs ?? 0} Pending`}
          icon={Briefcase}
          color={summary?.totalPendingApprovals ? 'amber' : 'blue'}
        />
        <StatCard
          title="Total Vacancies"
          value={summary?.totalVacancies || 0}
          subtitle="Across 28 States & 8 UTs"
          icon={Users}
          color="emerald"
        />
        <StatCard
          title="Candidate Inquiries"
          value={summary?.totalInquiries || 0}
          subtitle={`${summary?.pendingInquiries || 0} pending review`}
          icon={MessageSquare}
          color={summary?.pendingInquiries ? 'rose' : 'amber'}
        />
        <StatCard
          title="Alert Subscribers"
          value={summary?.totalSubscribers || 0}
          subtitle="Registered for Daily Alerts"
          icon={BellRing}
          color="purple"
        />
      </div>

      {/* 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Jobs Table */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Recently Published Recruitments</h3>
              <p className="text-[11px] text-slate-400">Latest government notifications active in database</p>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 overflow-x-auto">
            {stats?.recentJobs && stats.recentJobs.length > 0 ? (
              stats.recentJobs.map((job) => (
                <div key={job.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{job.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">{job.organization}</span>
                      <span>•</span>
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded">
                        {job.totalVacancies.toLocaleString()} Posts
                      </span>
                      <span>•</span>
                      <span>Closes: {job.lastDateToApply}</span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {job.department}
                    </span>
                    <a
                      href={`${SITE_URL}/jobs/${job.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-slate-400 hover:text-blue-600"
                      title="View on portal"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No recruitments available.</p>
            )}
          </div>
        </div>

        {/* Right Column: Inquiries & Department breakdown */}
        <div className="space-y-6">
          {/* Recent Candidate Inquiries */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Recent Inquiries</h3>
              <Link to="/inquiries" className="text-xs font-bold text-blue-600 hover:text-blue-800">
                All ({summary?.totalInquiries})
              </Link>
            </div>

            <div className="space-y-3">
              {stats?.recentInquiries && stats.recentInquiries.length > 0 ? (
                stats.recentInquiries.map((inq) => (
                  <div key={inq.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{inq.name}</span>
                      {inq.isResolved ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                          Resolved
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleResolveInquiry(inq.id)}
                          className="text-[10px] font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded cursor-pointer transition"
                        >
                          Mark Done
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 font-semibold">{inq.topic}</p>
                    <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">{inq.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No recent messages.</p>
              )}
            </div>
          </div>

          {/* Department Breakdown */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Jobs by Department</span>
            </h3>
            <div className="space-y-2 pt-1">
              {stats?.departments?.slice(0, 6).map((dept) => (
                <div key={dept.slug} className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">{dept.name}</span>
                  <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                    {dept.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
