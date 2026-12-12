import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  MessageSquare,
  MessageSquareText,
  BellRing,
  Users,
  ExternalLink,
  LogOut,
  ShieldCheck,
  ChevronRight,
  CheckSquare,
  MapPin,
  FileText,
  Palette,
  Bot,
  Megaphone,
  Plug,
  CalendarCheck, BarChart3, Pencil, Check, X } from 'lucide-react';
import { API_URL, SITE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { cmsService } from '../services/cms.service';
import { api } from '../services/api';

type AdminUi = { sidebarTitle: string; sidebarSubtitle: string };
const UI_DEFAULTS: AdminUi = { sidebarTitle: 'Govt Career Alerts', sidebarSubtitle: 'Control & Verification Console' };
const UI_CACHE = 'admin_sidebar_ui';
const cachedUi = (): AdminUi => {
  try {
    return { ...UI_DEFAULTS, ...JSON.parse(localStorage.getItem(UI_CACHE) || '{}') };
  } catch {
    return UI_DEFAULTS;
  }
};

const SUPERADMIN_PATHS = ['/branding', '/subscribers', '/users', '/marketing', '/integrations'];

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState<number>(0);
  // Sidebar name: admin panel only (the public site never reads it)
  const [ui, setUi] = useState<AdminUi>(cachedUi);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AdminUi>(ui);
  const [saving, setSaving] = useState(false);
  const [uiError, setUiError] = useState('');

  useEffect(() => {
    api
      .get<AdminUi>('/admin/ui')
      .then((res) => {
        if (res.data) {
          setUi(res.data);
          localStorage.setItem(UI_CACHE, JSON.stringify(res.data));
        }
      })
      .catch(() => {});
  }, []);

  const saveUi = async () => {
    setSaving(true);
    setUiError('');
    try {
      const res = await api.put<AdminUi>('/admin/ui', draft);
      const next = res.data || draft;
      setUi(next);
      localStorage.setItem(UI_CACHE, JSON.stringify(next));
      setEditing(false);
    } catch (e) {
      setUiError((e as Error).message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    cmsService
      .getApprovalsQueue()
      .then((res) => {
        setPendingCount(res.data?.counts?.totalPending || 0);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navGroups = [
    {
      title: 'Overview',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/reports', label: 'Reports', icon: BarChart3 },
        { to: '/approvals', label: 'Review Queue', icon: CheckSquare, badge: pendingCount }
      ]
    },
    {
      title: 'Content',
      items: [
        { to: '/jobs', label: 'Jobs', icon: Briefcase },
        { to: '/ai-inbox', label: 'AI Inbox', icon: Bot },
        { to: '/updates', label: 'Exam Updates', icon: CalendarCheck },
        { to: '/states', label: 'States & PSCs', icon: MapPin },
        { to: '/pages', label: 'Pages & Page SEO', icon: FileText }
      ]
    },
    {
      title: 'Growth',
      items: [
        { to: '/marketing', label: 'Marketing & Ads', icon: Megaphone },
        { to: '/branding', label: 'Branding & SEO', icon: Palette }
      ]
    },
    {
      title: 'Audience',
      items: [
        { to: '/inquiries', label: 'Inquiries', icon: MessageSquare },
        { to: '/feedback', label: 'Page Feedback', icon: MessageSquareText },
        { to: '/subscribers', label: 'Subscribers', icon: BellRing }
      ]
    },
    {
      title: 'Settings',
      items: [
        { to: '/integrations', label: 'AI Source & Categories', icon: Plug },
        { to: '/users', label: 'Team', icon: Users }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-[#0b2545] text-white flex flex-col shrink-0 h-screen sticky top-0 border-r border-blue-900/40 select-none shadow-xl z-30">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10 bg-[#081d37]">
        <img src="/brand/icon-192.png" alt="" className="w-9 h-9 rounded-xl shadow-md" />
        {editing ? (
          <div className="flex-1 min-w-0 space-y-1">
            <input
              value={draft.sidebarTitle}
              onChange={(e) => setDraft({ ...draft, sidebarTitle: e.target.value })}
              maxLength={40}
              placeholder="Sidebar name"
              aria-label="Sidebar name"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') void saveUi();
                if (e.key === 'Escape') setEditing(false);
              }}
              className="w-full rounded bg-white/10 px-1.5 py-0.5 text-xs font-bold text-white outline-none focus:ring-1 focus:ring-blue-400"
            />
            <input
              value={draft.sidebarSubtitle}
              onChange={(e) => setDraft({ ...draft, sidebarSubtitle: e.target.value })}
              maxLength={60}
              placeholder="Small line below (optional)"
              aria-label="Sidebar subtitle"
              onKeyDown={(e) => {
                if (e.key === 'Enter') void saveUi();
                if (e.key === 'Escape') setEditing(false);
              }}
              className="w-full rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-200 outline-none focus:ring-1 focus:ring-blue-400"
            />
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => void saveUi()} disabled={saving} className="inline-flex items-center gap-0.5 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold hover:bg-blue-500 disabled:opacity-60 cursor-pointer">
                <Check className="w-3 h-3" /> {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditing(false)} className="inline-flex items-center gap-0.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold hover:bg-white/20 cursor-pointer">
                <X className="w-3 h-3" /> Cancel
              </button>
              {uiError && <span className="text-[10px] text-rose-300 truncate">{uiError}</span>}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-w-0 group">
            <h1 className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5">
              <span className="truncate">{ui.sidebarTitle}</span>
              <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.5 rounded border border-blue-400/30 shrink-0">
                Admin
              </span>
              {user?.role === 'superadmin' && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(ui);
                    setEditing(true);
                  }}
                  title="Change the sidebar name (admin panel only)"
                  aria-label="Change the sidebar name"
                  className="shrink-0 p-0.5 rounded text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              )}
            </h1>
            {ui.sidebarSubtitle && <p className="text-[10px] text-slate-400 truncate">{ui.sidebarSubtitle}</p>}
          </div>
        )}
      </div>

      {/* Main Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {navGroups.map((group) => {
          const items = group.items.filter((item) => user?.role === 'superadmin' || !SUPERADMIN_PATHS.includes(item.to));
          if (!items.length) return null;
          return (
            <div key={group.title} className="space-y-1 pb-2">
              <div className="px-3 pt-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{group.title}</div>
              {items.map((item: { to: string; label: string; icon: React.ElementType; badge?: number }) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 ? (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-900 font-black text-[10px] leading-none">
                  {item.badge}
                </span>
              ) : (
                <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              )}
            </NavLink>
          );
        })}
            </div>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Developer &amp; Links
        </div>

        <a
          href={`${API_URL}/docs`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 hover:bg-emerald-900/50 hover:text-white transition-all group"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Swagger API Docs</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
        </a>

        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all"
        >
          <span>Open Public Enduser</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-50" />
        </a>
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-white/10 bg-[#081d37]">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-lg object-cover ring-1 ring-blue-400"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
                {user?.name?.charAt(0) || 'A'}
              </div>
            )}
            <div className="truncate">
              <p className="text-xs font-bold text-white truncate">{user?.name || 'Administrator'}</p>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                <ShieldCheck className="w-3 h-3" />
                <span className="capitalize">{user?.role || 'Admin'}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
