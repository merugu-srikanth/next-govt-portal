import React from 'react';
import { Bell, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Header: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left: Greeting & Status */}
      <div className="flex items-center gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span>Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              API Connected (:5000)
            </span>
          </h2>
          <p className="text-[11px] text-slate-400">
            Official Portal Administration • Real-Time Synchronization Active
          </p>
        </div>
      </div>

      {/* Right: Quick Tools */}
      <div className="flex items-center gap-3">
        {/* Environment Badge */}
        <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/60">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Dev Environment</span>
        </span>

        {/* Notifications Icon Button */}
        <button
          type="button"
          title="Notifications"
          className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
        </button>

        {/* User Mini Chip */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="hidden md:block text-left text-xs leading-tight">
            <p className="font-bold text-slate-800">{user?.name || 'Administrator'}</p>
            <p className="text-[10px] text-slate-400">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
