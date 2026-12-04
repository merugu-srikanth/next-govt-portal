import React, { useEffect, useState } from 'react';
import {
  Palette,
  Image as ImageIcon,
  Globe,
  Layout,
  Save,
  CheckCircle2,
  Clock,
  Upload,
  RotateCcw,
  Check,
  XCircle,
  Sparkles
} from 'lucide-react';
import { settingsService } from '../services/settings.service';
import { SiteSettingsData, SiteSettingsState } from '../types';

export const BrandingThemePage: React.FC = () => {
  const [settingsState, setSettingsState] = useState<SiteSettingsState | null>(null);
  const [draft, setDraft] = useState<SiteSettingsData | null>(null);
  const [activeTab, setActiveTab] = useState<'branding' | 'colors' | 'heroNav' | 'seo'>('branding');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await settingsService.getSettings();
      setSettingsState(res.data);
      setDraft(res.data.pending || res.data.published);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleFileUpload = async (
    file: File,
    field: 'logoUrl' | 'faviconUrl' | 'ogImageUrl'
  ) => {
    if (!draft) return;
    setUploadingField(field);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const res = await settingsService.uploadAsset(file.name, base64Data);
      const uploadedUrl = res.data.url;
      setDraft({
        ...draft,
        branding: {
          ...draft.branding,
          [field]: uploadedUrl
        }
      });
      showToast(`Uploaded ${file.name} — click Save Draft & then Approve to push live`);
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await settingsService.saveDraft(draft);
      setSettingsState(res.data);
      setDraft(res.data.pending || res.data.published);
      showToast('Saved changes to Pending Approval (not live on Enduser until approved)');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    try {
      const res = await settingsService.approvePending();
      setSettingsState(res.data);
      setDraft(res.data.published);
      showToast('Approved! Website colors, logo, favicon & SEO are now LIVE on Enduser.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDiscard = async () => {
    try {
      const res = await settingsService.discardDraft();
      setSettingsState(res.data);
      setDraft(res.data.published);
      showToast('Pending draft discarded — reverted to live published settings');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !draft || !settingsState) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading Branding, Theme &amp; SEO Studio...</p>
      </div>
    );
  }

  const hasPending = settingsState.approvalStatus === 'pending' && Boolean(settingsState.pending);

  const colorFields: Array<{ key: keyof SiteSettingsData['theme']; label: string }> = [
    { key: 'primaryNavy', label: 'Primary Navy' },
    { key: 'primaryBlue', label: 'Primary Brand Blue' },
    { key: 'accentSaffron', label: 'Accent Saffron / Orange' },
    { key: 'accentGreen', label: 'Accent Green' },
    { key: 'pageBg', label: 'Page Background' },
    { key: 'surfaceBg', label: 'Card / Surface Background' },
    { key: 'headerBg', label: 'Header Background' },
    { key: 'footerBg', label: 'Footer Background' },
    { key: 'textPrimary', label: 'Primary Text Color' },
    { key: 'tickerBgStart', label: 'Ticker Gradient Start' },
    { key: 'tickerBgEnd', label: 'Ticker Gradient End' }
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 text-white text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Website Branding, Theme Colors, Logo, Favicon &amp; Global SEO
          </h2>
          <p className="text-xs text-slate-500">
            Control every visual color, logo, favicon, navigation menu, hero banner, and SEO setting on Enduser
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={saving}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes (Pending Approval)'}</span>
        </button>
      </div>

      {/* Approval Status Banner */}
      {hasPending ? (
        <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 border-2 border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-200/70 text-amber-800">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-amber-950 text-sm">
                Pending Approval: Your branding, color, logo, favicon, or SEO edits are NOT live yet
              </h3>
              <p className="text-xs text-amber-800">
                Review your changes below and click <strong>Approve &amp; Publish Live</strong> to update the Enduser website.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleApprove}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Approve &amp; Publish Live</span>
            </button>
            <button
              type="button"
              onClick={handleDiscard}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
          </div>
        </div>
      ) : settingsState.approvalStatus === 'rejected' ? (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-800">
          <span className="font-bold flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-600" />
            Last draft was rejected ({settingsState.rejectionReason}). Edit and save again to resubmit.
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Enduser website is synced with your latest Approved Branding, Theme &amp; SEO settings.</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
        {[
          { id: 'branding', label: 'Brand, Logo & Favicon', icon: ImageIcon },
          { id: 'colors', label: 'Website Colors & Live Preview', icon: Palette },
          { id: 'heroNav', label: 'Hero, Navigation & Footer', icon: Layout },
          { id: 'seo', label: 'Global SEO, Robots & Ads', icon: Globe }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`px-4 py-2 rounded-xl inline-flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BRANDING, LOGO & FAVICON */}
      {activeTab === 'branding' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm">Website Identity &amp; Contacts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Website Brand Name</label>
                <input
                  type="text"
                  value={draft.branding.brandName}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, brandName: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Short Brand Code</label>
                <input
                  type="text"
                  value={draft.branding.shortBrand}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, shortBrand: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Header Tagline</label>
                <input
                  type="text"
                  value={draft.branding.tagline}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, tagline: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Header Motivational Quote</label>
                <input
                  type="text"
                  value={draft.branding.headerQuote}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, headerQuote: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Support Email</label>
                <input
                  type="email"
                  value={draft.branding.supportEmail}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, supportEmail: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Editorial Desk Email</label>
                <input
                  type="email"
                  value={draft.branding.editorialEmail}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, editorialEmail: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Editorial Team Name</label>
                <input
                  type="text"
                  value={draft.branding.editorialTeamName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, editorialTeamName: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Desk Working Hours</label>
                <input
                  type="text"
                  value={draft.branding.editorialHours}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, editorialHours: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Logo, Favicon, OG Image Uploaders */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <h3 className="font-extrabold text-slate-900 text-sm">Logo, Favicon &amp; Social Share Image</h3>

            {[
              {
                key: 'logoUrl' as const,
                label: 'Website Header Logo (PNG / SVG / WebP)',
                hint: 'Leave empty to use dynamic SVG emblem colored with your theme colors.'
              },
              {
                key: 'faviconUrl' as const,
                label: 'Browser Tab Favicon (.ico / .png / .svg)',
                hint: 'Updates the browser tab icon dynamically on all Enduser pages.'
              },
              {
                key: 'ogImageUrl' as const,
                label: 'Default OpenGraph (SEO Share) Image',
                hint: 'Shown when links are shared on WhatsApp, X/Twitter, or Facebook.'
              }
            ].map((asset) => {
              const currentVal = draft.branding[asset.key];
              return (
                <div key={asset.key} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{asset.label}</p>
                      <p className="text-[11px] text-slate-500">{asset.hint}</p>
                    </div>
                    {currentVal && (
                      <img
                        src={currentVal}
                        alt={asset.label}
                        className="w-10 h-10 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={currentVal}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          branding: { ...draft.branding, [asset.key]: e.target.value }
                        })
                      }
                      placeholder="Paste image URL or upload file..."
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingField === asset.key ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*,.ico"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file, asset.key);
                        }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: WEBSITE COLORS & LIVE PREVIEW */}
      {activeTab === 'colors' && (
        <div className="space-y-6 text-xs">
          {/* Live Preview Card */}
          <div
            className="rounded-3xl border border-slate-200 overflow-hidden shadow-sm"
            style={{ backgroundColor: draft.theme.pageBg, color: draft.theme.textPrimary }}
          >
            <div
              className="px-5 py-3 border-b border-slate-200 flex items-center justify-between"
              style={{ backgroundColor: draft.theme.headerBg }}
            >
              <div className="flex items-center gap-2.5">
                {draft.branding.logoUrl ? (
                  <img src={draft.branding.logoUrl} alt="Logo" className="w-8 h-8 object-contain rounded" />
                ) : (
                  <div
                    className="w-8 h-8 rounded-lg text-white font-black flex items-center justify-center"
                    style={{ backgroundColor: draft.theme.primaryBlue }}
                  >
                    {draft.branding.shortBrand}
                  </div>
                )}
                <div>
                  <p className="font-extrabold text-sm">{draft.branding.brandName}</p>
                  <p className="text-[10px] opacity-70">{draft.branding.tagline}</p>
                </div>
              </div>
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg text-white font-bold text-[11px]"
                style={{ backgroundColor: draft.theme.primaryBlue }}
              >
                Browse Jobs
              </button>
            </div>
            <div
              className="px-5 py-1.5 text-white text-[11px] font-semibold flex items-center gap-2"
              style={{
                background: `linear-gradient(90deg, ${draft.theme.tickerBgStart}, ${draft.theme.tickerBgEnd})`
              }}
            >
              <span
                className="px-2 py-0.5 rounded-full text-[9px] font-black"
                style={{ backgroundColor: draft.theme.accentSaffron }}
              >
                LIVE PREVIEW
              </span>
              <span>Latest Approved Notifications Ticker Bar</span>
            </div>
            <div className="p-5 flex flex-wrap gap-3">
              <div
                className="p-4 rounded-2xl border border-slate-200 flex-1 min-w-[200px]"
                style={{ backgroundColor: draft.theme.surfaceBg }}
              >
                <p className="font-extrabold text-sm">Sample Job Card Surface</p>
                <p className="text-[11px] opacity-75 mt-1">
                  Background, cards, buttons, and footer update dynamically from these colors.
                </p>
                <span
                  className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-white text-[10px] font-bold"
                  style={{ backgroundColor: draft.theme.accentGreen }}
                >
                  Open Vacancies
                </span>
              </div>
              <div
                className="p-4 rounded-2xl text-white flex-1 min-w-[200px]"
                style={{ backgroundColor: draft.theme.footerBg }}
              >
                <p className="font-bold text-xs">Footer Preview</p>
                <p className="text-[10px] opacity-75 mt-1">{draft.footer.copyrightText}</p>
              </div>
            </div>
          </div>

          {/* Color Pickers Grid */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6">
            <h3 className="font-extrabold text-slate-900 text-sm mb-4">Theme Color Tokens</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {colorFields.map(({ key, label }) => (
                <div key={key} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-800">{label}</p>
                    <p className="text-[10px] font-mono text-slate-500">{draft.theme[key]}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.theme[key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          theme: { ...draft.theme, [key]: e.target.value }
                        })
                      }
                      className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draft.theme[key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          theme: { ...draft.theme, [key]: e.target.value }
                        })
                      }
                      className="w-20 px-2 py-1 text-[11px] font-mono border border-slate-200 rounded-lg bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HERO, NAVIGATION & FOOTER */}
      {activeTab === 'heroNav' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3.5">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" /> Home Hero Banner &amp; Sidebar Promo
            </h3>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hero Top Quote</label>
              <input
                type="text"
                value={draft.hero.quote}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, quote: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hero Badge Text</label>
              <input
                type="text"
                value={draft.hero.badgeText}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, badgeText: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline Prefix</label>
                <input
                  type="text"
                  value={draft.hero.titlePrefix}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, titlePrefix: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline Highlight</label>
                <input
                  type="text"
                  value={draft.hero.titleHighlight}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, titleHighlight: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hero Subtitle</label>
              <textarea
                rows={3}
                value={draft.hero.subtitle}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Popular Search Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={draft.hero.popularSearchKeywords.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hero: {
                      ...draft.hero,
                      popularSearchKeywords: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    }
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3.5">
            <h3 className="font-extrabold text-slate-900 text-sm">Footer &amp; Navigation JSON</h3>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Footer Disclaimer Title</label>
              <input
                type="text"
                value={draft.footer.disclaimerTitle}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, disclaimerTitle: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Footer Disclaimer Body</label>
              <textarea
                rows={3}
                value={draft.footer.disclaimerText}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, disclaimerText: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Copyright Line</label>
              <input
                type="text"
                value={draft.footer.copyrightText}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, copyrightText: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Header Nav Links (JSON)</label>
              <textarea
                rows={5}
                value={JSON.stringify(draft.headerNav, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    if (Array.isArray(parsed)) setDraft({ ...draft, headerNav: parsed });
                  } catch {
                    // ignore invalid intermediate JSON
                  }
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-[11px]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GLOBAL SEO, ROBOTS & ADS */}
      {activeTab === 'seo' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 text-xs">
          <h3 className="font-extrabold text-slate-900 text-sm">Global SEO, Sitemap, Robots.txt &amp; AdSense</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Canonical Site URL</label>
              <input
                type="url"
                value={draft.seo.siteUrl}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, siteUrl: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Title Template (use %s)</label>
              <input
                type="text"
                value={draft.seo.titleTemplate}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...draft.seo, titleTemplate: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Default Meta Title</label>
              <input
                type="text"
                value={draft.seo.defaultTitle}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...draft.seo, defaultTitle: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Default Meta Description</label>
              <textarea
                rows={2}
                value={draft.seo.defaultDescription}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...draft.seo, defaultDescription: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Default Keywords (comma-separated)</label>
              <input
                type="text"
                value={draft.seo.defaultKeywords.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    seo: {
                      ...draft.seo,
                      defaultKeywords: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    }
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Google Site Verification Code</label>
              <input
                type="text"
                value={draft.seo.googleSiteVerification}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...draft.seo, googleSiteVerification: e.target.value } })
                }
                placeholder="google-site-verification token"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Google AdSense Publisher ID</label>
              <input
                type="text"
                value={draft.seo.adsenseClientId}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...draft.seo, adsenseClientId: e.target.value } })
                }
                placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Robots.txt Disallow Paths (comma-separated)</label>
              <input
                type="text"
                value={draft.seo.robotsDisallowPaths.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    seo: {
                      ...draft.seo,
                      robotsDisallowPaths: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    }
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.seo.robotsAllowAll}
                  onChange={(e) =>
                    setDraft({ ...draft, seo: { ...draft.seo, robotsAllowAll: e.target.checked } })
                  }
                  className="rounded border-slate-300"
                />
                <span>Allow Search Engine Indexing (robots.txt Allow: /)</span>
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Dynamic ads.txt Content</label>
              <textarea
                rows={3}
                value={draft.seo.adsTxtContent}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...draft.seo, adsTxtContent: e.target.value } })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
