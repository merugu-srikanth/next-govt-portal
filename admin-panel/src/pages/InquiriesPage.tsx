import React, { useEffect, useState } from 'react';
import { MessageSquare, CheckCircle, Clock, Mail, RefreshCw } from 'lucide-react';
import { contactService } from '../services/contact.service';
import { ContactMessage } from '../types';
import { ExcelButton } from '../components/ExcelButton';
import { exportInquiries } from '../lib/exports';

export const InquiriesPage: React.FC = () => {
  const [inquiries, setInquiries] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await contactService.getInquiries();
      setInquiries(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleResolve = async (id: string) => {
    try {
      await contactService.resolveInquiry(id);
      fetchInquiries();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredInquiries = inquiries.filter((item) => {
    if (filter === 'pending') return !item.isResolved;
    if (filter === 'resolved') return item.isResolved;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <span>Candidate Inquiries &amp; Correction Reports</span>
          </h2>
          <p className="text-xs text-slate-500">
            Messages and notifications correction requests submitted by candidates
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExcelButton onExport={exportInquiries} />
          {/* Tab Filter Pills */}
          <div className="p-1 bg-slate-200/80 rounded-xl flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              All ({inquiries.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'pending' ? 'bg-white text-rose-600 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Pending ({inquiries.filter((i) => !i.isResolved).length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('resolved')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'resolved' ? 'bg-white text-emerald-600 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Resolved ({inquiries.filter((i) => i.isResolved).length})
            </button>
          </div>

          <button
            type="button"
            onClick={fetchInquiries}
            title="Refresh Inquiries"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200/90">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs">Loading inquiries...</p>
          </div>
        ) : filteredInquiries.length > 0 ? (
          filteredInquiries.map((inq) => (
            <div
              key={inq.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition space-y-3 ${
                inq.isResolved ? 'border-slate-200/80 bg-slate-50/40' : 'border-amber-200 bg-amber-50/20'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                    {inq.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{inq.name}</h4>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span>{inq.email}</span>
                      <span>•</span>
                      <span>{new Date(inq.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                    {inq.topic}
                  </span>
                  {inq.isResolved ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Resolved</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleResolve(inq.id)}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>Mark as Resolved</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed border border-slate-100">
                {inq.message}
              </div>
            </div>
          ))
        ) : (
          <div className="py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200/90 space-y-2">
            <Clock className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold">No inquiries in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};
