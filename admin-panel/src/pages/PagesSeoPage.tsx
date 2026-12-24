import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Upload,
  Check,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Save,
  X
} from 'lucide-react';
import { cmsService } from '../services/cms.service';
import { ApprovalStatus, CmsPageContent } from '../types';
import { BulkUploadModal } from '../components/BulkUploadModal';
import { useLive } from '../lib/use-live';
import { CardGridSkeleton } from '../components/skeletons';
import { notify } from '../components/Dialogs';

export const PagesSeoPage: React.FC = () => {
  const [approvalFilter, setApprovalFilter] = useState<ApprovalStatus | 'all'>('all');
  const { data, loading, reload: fetchPages, change } = useLive(() => cmsService.getPages(approvalFilter), approvalFilter);
  const pages = data || [];
  const [editing, setEditing] = useState<Partial<CmsPageContent> | null>(null);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  /** Shows the change at once, saves it, then loads the fresh list. */
  const act = async (edit: (list: CmsPageContent[]) => CmsPageContent[], work: () => Promise<unknown>, done: string) => {
    const undo = change(edit);
    try {
      await work();
      showToast(done);
      fetchPages();
    } catch (err) {
      undo();
      notify.error(err instanceof Error ? err.message : 'Could not save');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.slug && !editing?.title) return;
    setSaving(true);
    try {
      const targetSlug = editing.slug || editing.title!.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await cmsService.savePageDraft(targetSlug, editing);
      showToast(`Saved "${editing.title || targetSlug}" draft — awaiting Admin Approval`);
      setEditing(null);
      fetchPages();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpload = async (items: Array<Record<string, unknown>>) => {
    const res = await cmsService.bulkCreatePages(items);
    const count = res.data?.count || items.length;
    showToast(`Uploaded ${count} CMS pages to Pending Approval queue`);
    setApprovalFilter('pending');
    fetchPages();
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
            CMS Pages, Editorial Guides &amp; Page SEO
          </h2>
          <p className="text-xs text-slate-500">
            Edit Home Editorial Guide, About, Policies, Disclaimer, Terms, Contact, or create custom pages — published after Admin Approval
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Bulk Upload Pages</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing({
                slug: '',
                title: '',
                pageType: 'custom',
                eyebrow: 'Career Resource',
                mainHeading: '',
                subtitle: '',
                quickAnswerTitle: '',
                quickAnswer: '',
                sections: [{ heading: 'Overview', paragraphs: ['Write detailed guide content here.'] }],
                faqs: [],
                seo: { metaTitle: '', metaDescription: '', keywords: [], canonicalUrl: '' },
                isActive: true
              })
            }
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Page</span>
          </button>
        </div>
      </div>

      <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs font-bold">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setApprovalFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl capitalize transition cursor-pointer ${
              approvalFilter === tab ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <CardGridSkeleton cards={6} />
        ) : (
          pages.map((page) => (
            <div
              key={page.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-sm">{page.title}</h3>
                      <p className="text-[11px] font-mono text-blue-600">/{page.slug}</p>
                    </div>
                  </div>
                  {page.approvalStatus === 'approved' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Approved
                    </span>
                  ) : page.approvalStatus === 'pending' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                      <XCircle className="w-3 h-3" /> Rejected
                    </span>
                  )}
                </div>

                <p className="text-xs font-bold text-slate-800 line-clamp-1">{page.mainHeading}</p>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] space-y-0.5">
                  <p className="font-bold text-slate-700 truncate">
                    SEO Title: {page.seo?.metaTitle || 'Auto'}
                  </p>
                  <p className="text-slate-500 line-clamp-2">
                    SEO Desc: {page.seo?.metaDescription || 'Auto'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-[11px] text-slate-400">
                  {page.sections?.length || 0} Sections • {page.faqs?.length || 0} FAQs
                </span>
                <div className="flex items-center gap-1.5">
                  {page.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => act((l) => l.map((x) => (x.id === page.id ? { ...x, approvalStatus: 'approved' as const } : x)), () => cmsService.updateApproval(page.id, 'approved'), `Approved & published /${page.slug}`)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Approve
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditing({ ...page })}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" /> Edit &amp; SEO
                  </button>
                  {page.pageType === 'custom' && (
                    <button
                      type="button"
                      onClick={() => act((l) => l.filter((x) => x.id !== page.id), () => cmsService.deletePage(page.id), `Deleted /${page.slug}`)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Edit CMS Page &amp; SEO ({editing.slug || 'New Page'})
                </h3>
                <p className="text-[11px] text-amber-600 font-semibold">
                  Saves as Pending Draft — live page keeps previous approved version until you Approve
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
                  <label className="block font-bold text-slate-700 mb-1">Page Title *</label>
                  <input
                    type="text"
                    required
                    value={editing.title || ''}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editing.id)}
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="e.g., exam-calendar-2026"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Eyebrow Label</label>
                  <input
                    type="text"
                    value={editing.eyebrow || ''}
                    onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Last Reviewed Label</label>
                  <input
                    type="text"
                    value={editing.lastReviewed || ''}
                    onChange={(e) => setEditing({ ...editing, lastReviewed: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Main H1 Heading *</label>
                  <input
                    type="text"
                    required
                    value={editing.mainHeading || ''}
                    onChange={(e) => setEditing({ ...editing, mainHeading: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Subtitle / Intro</label>
                  <textarea
                    rows={2}
                    value={editing.subtitle || ''}
                    onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Quick Answer / Featured Summary</label>
                  <textarea
                    rows={3}
                    value={editing.quickAnswer || ''}
                    onChange={(e) => setEditing({ ...editing, quickAnswer: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* Sections JSON or quick editor */}
                <div className="sm:col-span-2 border-t border-slate-100 pt-3">
                  <label className="block font-bold text-slate-700 mb-1">
                    Content Sections (JSON array of &#123; heading, paragraphs, bullets, tip &#125;)
                  </label>
                  <textarea
                    rows={5}
                    value={JSON.stringify(editing.sections || [], null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        if (Array.isArray(parsed)) setEditing({ ...editing, sections: parsed });
                      } catch {
                        // ignore while typing invalid JSON
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-[11px]"
                  />
                </div>

                {/* SEO Box */}
                <div className="sm:col-span-2 border-t border-slate-100 pt-3 space-y-2.5 bg-blue-50/40 p-4 rounded-2xl">
                  <p className="font-extrabold text-blue-900">Page SEO Metadata</p>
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
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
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
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
                  <input
                    type="text"
                    placeholder="SEO Keywords (comma-separated)"
                    value={(editing.seo?.keywords || []).join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: {
                          ...editing.seo,
                          keywords: e.target.value
                            .split(',')
                            .map((k) => k.trim())
                            .filter(Boolean)
                        }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  />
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
                  <span>{saving ? 'Saving...' : 'Save Draft (Pending Approval)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BulkUploadModal
        isOpen={isBulkOpen}
        entityType="pages"
        onClose={() => setIsBulkOpen(false)}
        onUpload={handleBulkUpload}
      />
    </div>
  );
};
