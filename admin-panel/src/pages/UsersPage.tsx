import React, { useCallback, useEffect, useState } from 'react';
import { Users, ShieldCheck, Clock, Plus, Pencil, Trash2, Ban, CheckCircle2, X, Lock } from 'lucide-react';
import { authService } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';
import { AdminUser } from '../types';
import { confirmDialog } from '../components/Dialogs';

type Role = AdminUser['role'];

const ROLE_HELP: Record<Role, string> = {
  superadmin: 'Everything: team, delete, publish, settings',
  admin: 'Approve / publish and edit jobs',
  editor: 'Create and edit jobs (needs approval)'
};

const OWNER_ID = 'admin-1';

interface FormState {
  id?: string;
  name: string;
  email: string;
  role: Role;
  password: string;
  builtIn?: boolean;
}

const EMPTY: FormState = { name: '', email: '', role: 'editor', password: '' };

export const UsersPage: React.FC = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authService.getUsers();
      setUsers(res.data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const save = async () => {
    if (!form) return;
    setSaving(true);
    setError('');
    try {
      if (form.id) {
        await authService.updateUser(form.id, {
          name: form.name,
          ...(form.builtIn ? {} : { email: form.email }),
          ...(form.id === OWNER_ID ? {} : { role: form.role }),
          ...(form.password ? { password: form.password } : {})
        });
        flash('User updated');
      } else {
        await authService.createUser({ name: form.name, email: form.email, role: form.role, password: form.password });
        flash('User added. Share the email and password with them privately.');
      }
      setForm(null);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const toggleDisabled = async (u: AdminUser) => {
    if (!(await confirmDialog(u.disabled ? { title: `Enable ${u.name}?`, message: 'They can log in again.', confirmText: 'Enable', tone: 'success' } : { title: `Disable ${u.name}?`, message: 'They are logged out and cannot log in until enabled.', confirmText: 'Disable', tone: 'danger' }))) return;
    try {
      await authService.updateUser(u.id, { disabled: !u.disabled });
      flash(u.disabled ? 'User enabled' : 'User disabled');
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const remove = async (u: AdminUser) => {
    if (!(await confirmDialog({ title: `Delete ${u.name}?`, message: `${u.email} is logged out and cannot log in again.`, confirmText: 'Delete', tone: 'danger' }))) return;
    try {
      await authService.deleteUser(u.id);
      flash('User deleted');
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const isMe = (u: AdminUser) => u.id === me?.id;
  const locked = (u: AdminUser) => u.id === OWNER_ID;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Portal Administrators &amp; Editors</span>
          </h2>
          <p className="text-xs text-slate-500">Add team members, change their role or password, disable or delete them.</p>
        </div>
        <button
          onClick={() => {
            setError('');
            setForm({ ...EMPTY });
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> Add user
        </button>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">{notice}</div>}
      {error && !form && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700">{error}</div>}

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
              className={`bg-white rounded-3xl border p-5 shadow-xs space-y-4 hover:shadow-md transition ${u.disabled ? 'border-slate-200 opacity-60' : 'border-slate-200/90'}`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                  {u.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-slate-900 text-sm truncate">
                    {u.name}
                    {isMe(u) && <span className="ml-1.5 text-[10px] font-bold text-blue-600">(you)</span>}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <ShieldCheck className="w-3 h-3" />
                      <span className="uppercase">{u.role}</span>
                    </span>
                    {u.disabled && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                        DISABLED
                      </span>
                    )}
                    {locked(u) && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-200" title="Login set in the server settings: cannot be deleted or disabled">
                        <Lock className="w-3 h-3" /> MAIN LOGIN
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="mr-auto flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Last login: {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                </span>
                <button
                  onClick={() => {
                    setError('');
                    setForm({ id: u.id, name: u.name, email: u.email, role: u.role, password: '', builtIn: u.builtIn });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                {!locked(u) && !isMe(u) && (
                  <>
                    <button
                      onClick={() => void toggleDisabled(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {u.disabled ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Ban className="w-3.5 h-3.5 text-amber-600" />}
                      {u.disabled ? 'Enable' : 'Disable'}
                    </button>
                    <button
                      onClick={() => void remove(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Roles banner */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/60 text-xs text-blue-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Roles</p>
          <p className="text-[11px] text-blue-700 leading-relaxed">
            Super admin: everything, including this Team page. Admin: approve, publish and edit jobs. Editor: create and edit jobs that wait for approval.
            Disabling or deleting a user logs them out at once. The main login is set in the server settings and cannot be removed here.
          </p>
        </div>
      </div>

      {/* Add / edit modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => !saving && setForm(null)}>
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">{form.id ? 'Edit user' : 'Add user'}</h3>
              <button onClick={() => setForm(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="block space-y-1 text-xs font-semibold text-slate-700">
              <span>Name</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-slate-700">
              <span>Email (login)</span>
              <input
                type="email"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-400"
                value={form.email}
                disabled={!!form.builtIn}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {form.builtIn && <span className="block text-[10px] font-normal text-slate-400">Set in the server settings: cannot be changed here.</span>}
            </label>
            <label className="block space-y-1 text-xs font-semibold text-slate-700">
              <span>Role</span>
              <select
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-400"
                value={form.role}
                disabled={form.id === OWNER_ID || form.id === me?.id}
                onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              >
                {(Object.keys(ROLE_HELP) as Role[]).map((r) => (
                  <option key={r} value={r}>
                    {r} - {ROLE_HELP[r]}
                  </option>
                ))}
              </select>
            </label>
            {form.id !== OWNER_ID && (
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>{form.id ? 'New password (leave empty to keep the current one)' : 'Password'}</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <span className="block text-[10px] font-normal text-slate-400">At least 10 characters.</span>
              </label>
            )}
            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}
            <div className="flex justify-end gap-2">
              <button onClick={() => setForm(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700">
                Cancel
              </button>
              <button
                onClick={() => void save()}
                disabled={saving}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? 'Saving...' : form.id ? 'Save changes' : 'Add user'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
