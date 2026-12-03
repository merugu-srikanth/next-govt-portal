import React, { useEffect, useState } from 'react';
import { Users, ShieldCheck, Clock, KeyRound } from 'lucide-react';
import { authService } from '../services/auth.service';
import { AdminUser } from '../types';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await authService.getUsers();
        setUsers(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          <span>Portal Administrators &amp; Editors</span>
        </h2>
        <p className="text-xs text-slate-500">
          Authorized personnel with access to recruitment publishing, inquiry review, and database administration
        </p>
      </div>

      {/* Admin Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs">Loading admin team...</p>
          </div>
        ) : (
          users.map((u) => (
            <div
              key={u.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4 hover:shadow-md transition"
            >
              <div className="flex items-center gap-3.5">
                {u.avatar ? (
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-xs"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    {u.name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-extrabold text-slate-900 text-sm truncate">{u.name}</h3>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span className="uppercase">{u.role}</span>
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                  <span>2FA Enabled</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Last: {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : 'Active'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Security Guidance Banner */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/60 text-xs text-blue-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Role-Based Access Control (RBAC) Policies Active</p>
          <p className="text-[11px] text-blue-700 leading-relaxed">
            Super Administrator accounts possess full delete &amp; publishing rights. Editor accounts can draft and update recruitment notifications. All admin API endpoints are protected with Bearer JWT tokens verified on the Node.js backend.
          </p>
        </div>
      </div>
    </div>
  );
};
