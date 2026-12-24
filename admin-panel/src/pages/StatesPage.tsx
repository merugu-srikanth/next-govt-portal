import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  Upload,
  Check,
  XCircle,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Search,
  Save,
  X
} from 'lucide-react';
import { stateService } from '../services/state.service';
import { ApprovalStatus, StateInfo } from '../types';
import { BulkUploadModal } from '../components/BulkUploadModal';
import { ExcelButton } from '../components/ExcelButton';
import { exportStates } from '../lib/exports';
import { useDebounced, useLive } from '../lib/use-live';
import { TableRowsSkeleton } from '../components/skeletons';
import { notify } from '../components/Dialogs';

const REGIONS: StateInfo['region'][] = ['South', 'North', 'West', 'East', 'Central', 'North-East', 'UT'];

export const StatesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState<ApprovalStatus | 'all'>('all');
  const query = useDebounced(search.trim());
  const { data, loading, reload: fetchStates, change } = useLive(
    () => stateService.getStates({ search: query || undefined, approvalStatus: approvalFilter }),
    `${approvalFilter}|${query}`
  );
  const states = data || [];
  const [toast, setToast] = useState<string | null>(null);

  // Modal state
  const [editing, setEditing] = useState<Partial<StateInfo> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  /** Shows the change at once, saves it, then loads the fresh list. */
  const act = async (edit: (list: StateInfo[]) => StateInfo[], work: () => Promise<unknown>, done: string) => {
    const undo = change(edit);
    try {
      await work();
      showToast(done);
      fetchStates();
    } catch (err) {
      undo();
      notify.error(err instanceof Error ? err.message : 'Could not save');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    setSaving(true);
    try {
      if (isNew) {
        await stateService.createState(editing);
        showToast(`Created state "${editing.name}" — queued for Admin Approval`);
      } else if (editing.slug) {
        await stateService.updateState(editing.slug, editing);
        showToast(`Updated "${editing.name}" — queued for Admin Approval`);
      }
      setEditing(null);
      fetchStates();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpload = async (items: Array<Record<string, unknown>>) => {
    const res = await stateService.bulkCreateStates(items);
    const count = res.data?.count || items.length;
    showToast(`Bulk uploaded ${count} states into Pending Approval queue`);
    setApprovalFilter('pending');
    fetchStates();
    return count;
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 text-white text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            States &amp; Union Territories Directory + SEO
          </h2>
          <p className="text-xs text-slate-500">
            Manage all states, PSC official portals, vacancy counts, and State SEO tags (Approval required for Enduser)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExcelButton onExport={exportStates} />
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Bulk Upload States</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing({
                name: '',
                capital: '',
                region: 'South',
                isUnionTerritory: false,
                pscName: '',
                pscFullName: '',
                pscWebsite: 'https://www.india.gov.in',
                activeJobsCount: 0,
                totalVacancies: '0+',
                keyRecruitments: ['State PSC', 'State Police'],
                seo: { metaTitle: '', metaDescription: '', keywords: [] }
              });
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add State / UT</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs font-bold">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setApprovalFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl capitalize transition cursor-pointer ${
                approvalFilter === tab
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search state, PSC, capital..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* States Grid/Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">State / UT</th>
                <th className="py-3 px-4">PSC &amp; Portal</th>
                <th className="py-3 px-4">Region</th>
                <th className="py-3 px-4">Vacancies</th>
                <th className="py-3 px-4">Approval</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <TableRowsSkeleton cols={6} />
              ) : (
                states.map((st) => (
                  <tr key={st.slug} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                        <div>
                          <p className="font-bold text-slate-900">{st.name}</p>
                          <p className="text-[11px] text-slate-400">
                            Capital: {st.capital} • /{st.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{st.pscName}</p>
                      <p className="text-[10px] text-blue-600 truncate max-w-[180px]">{st.pscWebsite}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {st.region}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-700">
                      {st.totalVacancies} ({st.activeJobsCount} jobs)
                    </td>
                    <td className="py-3 px-4">
                      {(st.approvalStatus || 'approved') === 'approved' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Approved
                        </span>
                      ) : st.approvalStatus === 'pending' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                          <Clock className="w-3 h-3" /> Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {st.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => act((l) => l.map((x) => (x.slug === st.slug ? { ...x, approvalStatus: 'approved' as const } : x)), () => stateService.updateApproval(st.slug, 'approved'), `Approved ${st.name}`)}
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...st });
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => act((l) => l.filter((x) => x.slug !== st.slug), () => stateService.deleteState(st.slug), `Deleted ${st.name}`)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Create State Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  {isNew ? 'Add New State / UT' : `Edit ${editing.name}`}
                </h3>
                <p className="text-[11px] text-amber-600 font-semibold">
                  Changes require Admin Approval before updating Enduser
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State / UT Name *</label>
                  <input
                    type="text"
                    required
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Capital *</label>
                  <input
                    type="text"
                    required
                    value={editing.capital || ''}
                    onChange={(e) => setEditing({ ...editing, capital: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Region</label>
                  <select
                    value={editing.region || 'South'}
                    onChange={(e) =>
                      setEditing({ ...editing, region: e.target.value as StateInfo['region'] })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">PSC Short Name</label>
                  <input
                    type="text"
                    value={editing.pscName || ''}
                    onChange={(e) => setEditing({ ...editing, pscName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">PSC Full Name</label>
                  <input
                    type="text"
                    value={editing.pscFullName || ''}
                    onChange={(e) => setEditing({ ...editing, pscFullName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">PSC Website URL</label>
                  <input
                    type="url"
                    value={editing.pscWebsite || ''}
                    onChange={(e) => setEditing({ ...editing, pscWebsite: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vacancies Display</label>
                  <input
                    type="text"
                    value={editing.totalVacancies || ''}
                    onChange={(e) => setEditing({ ...editing, totalVacancies: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2 border-t border-slate-100 pt-3">
                  <p className="font-extrabold text-slate-800 mb-2">SEO Metadata for State Page</p>
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      placeholder="SEO Meta Title"
                      value={editing.seo?.metaTitle || ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          seo: { ...editing.seo, metaTitle: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                    <textarea
                      rows={2}
                      placeholder="SEO Meta Description"
                      value={editing.seo?.metaDescription || ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          seo: { ...editing.seo, metaDescription: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save as Pending Approval'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BulkUploadModal
        isOpen={isBulkOpen}
        entityType="states"
        onClose={() => setIsBulkOpen(false)}
        onUpload={handleBulkUpload}
      />
    </div>
  );
};
