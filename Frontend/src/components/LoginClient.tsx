'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import Emblem from '@/components/Emblem';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Sparkles,
  User,
  Bell
} from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';

export default function LoginClient() {
  const [activeTab, setActiveTab] = useState<'candidate' | 'admin'>('candidate');

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminSuccess, setAdminSuccess] = useState<{
    token: string;
    user: { name: string; email: string; role: string };
  } | null>(null);

  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidateState, setCandidateState] = useState('All India');
  const [candidateQual, setCandidateQual] = useState('Graduate');
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateError, setCandidateError] = useState<string | null>(null);
  const [candidateSuccess, setCandidateSuccess] = useState(false);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setAdminLoading(true);

    try {
      const res = await fetch(`${SITE_CONFIG.apiUrl}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail, password: adminPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed. Please verify credentials.');
      }

      setAdminSuccess(data.data);
      if (typeof window !== 'undefined') {
        localStorage.setItem('bharatrojgar_admin_token', data.data.token);
        localStorage.setItem('bharatrojgar_admin_user', JSON.stringify(data.data.user));
      }
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Login failed. Please verify backend connectivity.');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateEmail.trim()) return;
    setCandidateLoading(true);
    setCandidateError(null);

    try {
      const res = await fetch(`${SITE_CONFIG.apiUrl}/public/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: candidateEmail.trim(),
          preferredStates: [candidateState],
          preferredQualifications: [candidateQual]
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Unable to register job alert right now.');
      }
      setCandidateSuccess(true);
    } catch (err) {
      setCandidateError(
        err instanceof Error ? err.message : 'Could not reach subscription server. Please retry.'
      );
    } finally {
      setCandidateLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <div className="shrink-0 z-40 w-full">
        <Header />
      </div>

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'Alerts & Staff Sign-In' }]} />

        <div className="text-center space-y-2.5 my-6">
          <div className="inline-flex items-center justify-center p-2.5 bg-white rounded-2xl shadow-xs border border-slate-200/80 mb-1">
            <Emblem type="brand" size={44} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {SITE_CONFIG.brandName} Alerts &amp; Staff Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Activate free candidate recruitment alerts or sign in as an authorized editorial staff member.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="p-1 bg-slate-200/80 rounded-2xl flex items-center shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('candidate')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'candidate'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4 text-indigo-600" />
              <span>Candidate Job Alerts</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Staff Admin Console</span>
            </button>
          </div>
        </div>

        {activeTab === 'candidate' && (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                Aspirant Notification Hub
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 mt-2">
                Free Candidate Job Alerts
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                No passwords required. Get notifications tailored to your preferred state and qualification.
              </p>
            </div>

            {candidateSuccess ? (
              <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-200 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-indigo-900">
                  Subscription Confirmed
                </h3>
                <p className="text-xs text-indigo-700 max-w-sm mx-auto leading-relaxed">
                  Verified alerts for <strong>{candidateQual}</strong> roles in <strong>{candidateState}</strong> will be sent to <strong>{candidateEmail}</strong>.
                </p>
                <div className="pt-2">
                  <Link
                    href="/govt-jobs"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
                  >
                    <span>Browse All Jobs Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCandidateSubmit} className="space-y-4">
                {candidateError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2.5 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{candidateError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="candidate-email" className="block text-xs font-bold text-slate-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="candidate-email"
                      type="email"
                      required
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder="aspirant@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="candidate-state" className="block text-xs font-bold text-slate-700">
                      Preferred State
                    </label>
                    <select
                      id="candidate-state"
                      value={candidateState}
                      onChange={(e) => setCandidateState(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="All India">All India (Central)</option>
                      <option value="Telangana">Telangana</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Uttar Pradesh">Uttar Pradesh</option>
                      <option value="Bihar">Bihar</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="candidate-qual" className="block text-xs font-bold text-slate-700">
                      Highest Qualification
                    </label>
                    <select
                      id="candidate-qual"
                      value={candidateQual}
                      onChange={(e) => setCandidateQual(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="10th Pass">10th Pass</option>
                      <option value="12th/10+2">12th / Intermediate</option>
                      <option value="ITI">ITI</option>
                      <option value="Diploma">Diploma / Polytechnic</option>
                      <option value="Graduate">Graduate / Degree</option>
                      <option value="Post Graduate">Post Graduate</option>
                      <option value="B.Tech/BE">B.Tech / B.E</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={candidateLoading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {candidateLoading ? (
                    <span>Registering Alert...</span>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      <span>Activate Free Verified Job Alerts</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                  Staff Security Gateway
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 mt-2">
                  Administrator Sign In
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sign in with your authorized editorial staff credentials.
                </p>
              </div>

              {adminSuccess ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-emerald-900">
                        Authentication Successful
                      </h3>
                      <p className="text-xs text-emerald-700">
                        Logged in as <strong>{adminSuccess.user.name}</strong> ({adminSuccess.user.role})
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={`${SITE_CONFIG.adminUrl}/dashboard`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                    >
                      <span>Launch Admin Console</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setAdminSuccess(null)}
                      className="py-2.5 px-4 bg-white hover:bg-emerald-100/50 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-300 transition cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAdminSubmit} className="space-y-4">
                  {adminError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2.5 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="flex-1 font-semibold">{adminError}</div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="admin-email" className="block text-xs font-bold text-slate-700">
                      Staff Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-email"
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="staff@example.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="admin-password" className="block text-xs font-bold text-slate-700">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={adminLoading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {adminLoading ? (
                      <span>Authenticating...</span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Sign In to Admin Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="bg-gradient-to-br from-[#0b2545] to-[#081d37] text-white rounded-3xl p-6 shadow-md border border-blue-900/30 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-blue-500/20 text-blue-300">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-extrabold text-sm text-white">
                      Standalone Admin Panel
                    </h3>
                    <p className="text-[11px] text-blue-200">Editorial &amp; Moderation Workspace</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Authorized staff can manage job postings, candidate support tickets, and alert subscribers in the dedicated admin console.
                </p>

                <a
                  href={SITE_CONFIG.adminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                >
                  <span>Open Admin Panel</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-emerald-700">
                  <FileCode className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    API Documentation
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900">
                  Interactive Swagger / OpenAPI UI
                </h4>
                <a
                  href={`${SITE_CONFIG.apiUrl}/docs`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline"
                >
                  <span>Explore API Docs</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
