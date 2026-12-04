import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';

export const Header: React.FC = () => {
  const { user } = useAuth();
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const ping = () =>
      fetch(`${API_URL}/public/health`)
        .then((r) => setOnline(r.ok))
        .catch(() => setOnline(false));
    ping();
    const timer = window.setInterval(ping, 60000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left: Greeting & Status */}
      <div className="flex items-center gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span>Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${online === false ? 'text-rose-700 bg-rose-50 border-rose-200' : 'text-emerald-700 bg-emerald-50 border-emerald-200/60'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${online === false ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              {online === null ? 'Checking API' : online ? 'API online' : 'API offline'}
            </span>
          </h2>
        </div>
      </div>

      {/* Right: Quick Tools */}
      <div className="flex items-center gap-3">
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
