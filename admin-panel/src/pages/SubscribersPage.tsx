import React, { useEffect, useState } from 'react';
import { BellRing, Mail, CheckCircle2, ShieldAlert, RefreshCw } from 'lucide-react';
import { subscriptionService } from '../services/subscription.service';
import { JobAlertSubscription } from '../types';
import { ExcelButton } from '../components/ExcelButton';
import { exportSubscribers } from '../lib/exports';

export const SubscribersPage: React.FC = () => {
  const [subscribers, setSubscribers] = useState<JobAlertSubscription[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const res = await subscriptionService.getSubscribers();
      setSubscribers(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BellRing className="w-5 h-5 text-purple-600" />
            <span>Daily Job Alert Subscribers</span>
          </h2>
          <p className="text-xs text-slate-500">
            Aspirants registered to receive automated recruitment email notifications
          </p>
        </div>

        <ExcelButton onExport={exportSubscribers} />

        <button
          type="button"
          onClick={fetchSubscribers}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 self-start cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Subscribers Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-4">Subscriber</th>
                <th className="py-3.5 px-4">Targeted States</th>
                <th className="py-3.5 px-4">Interests</th>
                <th className="py-3.5 px-4">Subscribed At</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading subscriber database...</span>
                  </td>
                </tr>
              ) : subscribers.length > 0 ? (
                subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{sub.email}</span>
                      </div>
                      {(sub.name || sub.phone) && (
                        <div className="mt-1 text-[11px] text-slate-600">
                          {sub.name}
                          {sub.name && sub.phone ? ' · ' : ''}
                          {sub.phone}
                        </div>
                      )}
                      <div className="mt-1 flex gap-1">
                        {(sub.channels && sub.channels.length ? sub.channels : ['email']).map((c) => (
                          <span key={c} className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[10px] capitalize">
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {sub.preferredStates && sub.preferredStates.length > 0 ? (
                          sub.preferredStates.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold text-[10px]">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic">All India</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {sub.preferredQualifications && sub.preferredQualifications.length > 0 ? (
                          sub.preferredQualifications.map((q) => (
                            <span key={q} className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold text-[10px]">
                              {q}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic">All Degrees</span>
                        )}
                      </div>
                      {[...(sub.preferredDepartments || []), ...(sub.preferredOrgTypes || [])].length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {[...(sub.preferredDepartments || []), ...(sub.preferredOrgTypes || [])].map((d) => (
                            <span key={d} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-semibold text-[10px]">
                              {d}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-500">
                      {new Date(sub.subscribedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      {sub.isActive ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                          <ShieldAlert className="w-3 h-3 text-slate-400" />
                          <span>Unsubscribed</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    No active subscribers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
