'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BellRing,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  User,
  X
} from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';
import { MAP_STATES } from '@/lib/india-states';
import { getPushToken } from '@/lib/push';
import { markSubscribed } from '@/lib/visitor';

const QUALIFICATIONS = [
  '10th Pass',
  '12th/10+2',
  'ITI',
  'Diploma',
  'Graduate',
  'Post-Graduate',
  'B.Tech/BE',
  'LLB',
  'BCA/MCA',
  'Medical/MBBS',
  'PhD',
  'Any Qualification'
];

const DEPARTMENTS = [
  'Bank',
  'UPSC',
  'SSC',
  'Railway',
  'Defence/Police',
  'PSU',
  'State PSC',
  'Judicial',
  'Post Office',
  'Teaching',
  'Medical',
  'Research',
  'Other'
];

const ORG_TYPES = ['Central Govt', 'State Govt', 'PSU', 'Banking', 'Defence', 'Autonomous'];

const STATES = ['All India (Central Govt)', ...MAP_STATES.map((s) => s.name).sort((a, b) => a.localeCompare(b))];

/** A dropdown that lets the candidate tick several options. */
function MultiSelect({
  id,
  label,
  placeholder,
  options,
  value,
  onChange
}: {
  id: string;
  label: string;
  placeholder: string;
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const toggle = (opt: string) =>
    onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);

  return (
    <div className="space-y-1.5" ref={boxRef}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700">
        {label}
      </label>
      <div className="relative">
        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs font-medium text-slate-900 flex items-center gap-2 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 cursor-pointer"
        >
          <span className="flex-1 flex flex-wrap gap-1">
            {value.length === 0 ? (
              <span className="text-slate-400">{placeholder}</span>
            ) : (
              value.map((v) => (
                <span
                  key={v}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-semibold"
                >
                  {v}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    aria-label={`Remove ${v}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggle(v);
                    }}
                  />
                </span>
              ))
            )}
          </span>
          <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div
            role="listbox"
            aria-multiselectable="true"
            className="absolute z-30 mt-1 w-full max-h-64 overflow-auto bg-white border border-slate-200 rounded-xl shadow-lg p-1"
          >
            {options.map((opt) => {
              const checked = value.includes(opt);
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs cursor-pointer ${
                    checked ? 'bg-indigo-50 text-indigo-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(opt)}
                    className="w-3.5 h-3.5 accent-indigo-600"
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const inputClass =
  'w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition';

export default function JobAlertsClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [byPush, setByPush] = useState(true);
  const [byEmail, setByEmail] = useState(true);
  const [byWhatsapp, setByWhatsapp] = useState(true);
  const [qualifications, setQualifications] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [orgTypes, setOrgTypes] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const channels = [byPush && 'push', byEmail && 'email', byWhatsapp && 'whatsapp'].filter(Boolean) as string[];
    if (!channels.length) return setError('Please choose at least one way to get alerts.');
    if (byWhatsapp && !phone.trim()) return setError('Please enter your WhatsApp mobile number, or untick WhatsApp.');
    if (!qualifications.length) return setError('Please choose at least one qualification.');
    if (!agree) return setError('Please tick the box to agree to receive job alerts.');

    setLoading(true);
    try {
      let pushToken: string | undefined;
      if (byPush) {
        try {
          pushToken = await getPushToken();
        } catch (err) {
          throw new Error(
            `${err instanceof Error ? err.message : 'Could not turn on notifications.'} Or untick "Phone / browser notifications" to continue.`
          );
        }
      }
      const res = await fetch(`${SITE_CONFIG.apiUrl}/public/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          channels,
          pushToken,
          preferredQualifications: qualifications,
          preferredStates: states,
          preferredDepartments: departments,
          preferredOrgTypes: orgTypes
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.message || 'Could not activate alerts right now. Please try again.');
      }
      setDone(true);
      markSubscribed();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not activate alerts right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] text-slate-900">
      <div className="shrink-0 z-40 w-full max-lg:contents">
        <Header />
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-8 w-full">
        <Breadcrumbs items={[{ label: 'Free Job Alerts' }]} />

        <div className="text-center space-y-1.5 sm:space-y-2 my-3 sm:my-6">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
            <Bell className="w-3.5 h-3.5" /> 100% Free · No Password Needed
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Activate Free Verified Job Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
            Tell us what you are looking for. You will get <strong>instant notifications, WhatsApp and email alerts</strong>{' '}
            only for the government jobs that match your qualification, state and preferred departments.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 items-start">
          {/* Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-8 shadow-xs">
            {done ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-base font-bold text-emerald-900">Your job alerts are active</h2>
                <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                  Thank you{name.trim() ? `, ${name.trim()}` : ''}. We will send alerts that match your interests
                  {byEmail ? ` to ${email.trim()}` : ''}
                  {byEmail && byWhatsapp ? ' and' : ''}
                  {byWhatsapp ? ' on WhatsApp' : ''}
                  {byPush ? '. Notifications are on for this device' : ''}. You can stop them any time.
                </p>
                <Link
                  href="/govt-jobs"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition"
                >
                  Browse latest jobs <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Your details</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Takes less than one minute.</p>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2.5 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="ja-name" className="block text-xs font-bold text-slate-700">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="ja-name"
                        required
                        maxLength={80}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ja-email" className="block text-xs font-bold text-slate-700">
                      Email / Gmail
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="ja-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        autoComplete="email"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="ja-phone" className="block text-xs font-bold text-slate-700">
                      Mobile Number (WhatsApp)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="ja-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={14}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^\d+ ]/g, ''))}
                        placeholder="10-digit mobile number"
                        autoComplete="tel-national"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-slate-700">Send my alerts on</span>
                  <p className="text-[11px] text-slate-500">
                    For notifications, your browser will ask you to <strong>Allow</strong>. Tap Allow to get alerts instantly on this phone or computer.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <label
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        byPush ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <input type="checkbox" checked={byPush} onChange={(e) => setByPush(e.target.checked)} className="accent-amber-600" />
                      <BellRing className="w-4 h-4" /> Phone / browser notifications
                    </label>
                    <label
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        byWhatsapp ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <input type="checkbox" checked={byWhatsapp} onChange={(e) => setByWhatsapp(e.target.checked)} className="accent-emerald-600" />
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </label>
                    <label
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        byEmail ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <input type="checkbox" checked={byEmail} onChange={(e) => setByEmail(e.target.checked)} className="accent-indigo-600" />
                      <Mail className="w-4 h-4" /> Email
                    </label>
                  </div>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <h2 className="text-sm font-extrabold text-slate-900 mt-4 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" /> Your interests
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose one or more in each list. Leave a list empty to get all of them.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MultiSelect
                    id="ja-qual"
                    label="Qualifications"
                    placeholder="Select your qualifications"
                    options={QUALIFICATIONS}
                    value={qualifications}
                    onChange={setQualifications}
                  />
                  <MultiSelect
                    id="ja-state"
                    label="Preferred States"
                    placeholder="All India"
                    options={STATES}
                    value={states}
                    onChange={setStates}
                  />
                  <MultiSelect
                    id="ja-dept"
                    label="Preferred Departments"
                    placeholder="All departments"
                    options={DEPARTMENTS}
                    value={departments}
                    onChange={setDepartments}
                  />
                  <MultiSelect
                    id="ja-org"
                    label="Preferred Organization Types"
                    placeholder="All organization types"
                    options={ORG_TYPES}
                    value={orgTypes}
                    onChange={setOrgTypes}
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <span>
                    I agree to receive free job alerts from {SITE_CONFIG.brandName} on the options I chose above. I can stop
                    them any time. Read our{' '}
                    <Link href="/privacy-policy" className="text-indigo-700 font-semibold hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    'Activating your alerts...'
                  ) : (
                    <>
                      <Bell className="w-4 h-4" /> Activate Free Verified Job Alerts
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right side: how it works */}
          <aside className="lg:col-span-5 space-y-3 sm:space-y-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-xs">
              <h2 className="text-base font-extrabold text-slate-900">How free job alerts work</h2>
              <ol className="mt-4 space-y-4">
                {[
                  {
                    t: 'You choose your interests',
                    d: 'Qualification, states, departments and organization types. Nothing else is needed.'
                  },
                  {
                    t: 'We check official notices 24/7',
                    d: 'Our team reads new recruitment notices from official websites every day, including Sundays and holidays.'
                  },
                  {
                    t: 'We match each job to you',
                    d: 'A job reaches you only when it fits what you selected. For example, a 10th pass candidate does not get PhD jobs.'
                  },
                  {
                    t: 'You get a short alert',
                    d: 'Post name, vacancies, last date and the official link, as a notification on your phone or computer, and on WhatsApp / email.'
                  }
                ].map((s, i) => (
                  <li key={s.t} className="flex gap-3">
                    <span className="w-7 h-7 shrink-0 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{s.t}</p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-emerald-50 rounded-2xl sm:rounded-3xl border border-emerald-200 p-4 sm:p-6">
              <h2 className="text-base font-extrabold text-emerald-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> Our no-spam promise
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-emerald-900 leading-relaxed">
                {[
                  'Only jobs that match your interests. No promotions, no advertisements, no forwarded messages.',
                  'Your number and email are never sold or shared with anyone.',
                  'We never ask for money, OTP or bank details. Alerts are always free.',
                  'The same job is never sent to you twice.',
                  'Stop any time: block notifications in your browser, reply STOP on WhatsApp or use the unsubscribe link in any email.'
                ].map((p) => (
                  <li key={p} className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-xs">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" /> What you will receive
              </h2>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700 list-disc pl-5 leading-relaxed">
                <li>New recruitment notifications that match you</li>
                <li>Last-date reminders for jobs you are eligible for</li>
                <li>Admit card, answer key and result updates for those exams</li>
              </ul>
              <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
                Always confirm details in the official notification before you apply. Questions? Write to{' '}
                <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-indigo-700 font-semibold">
                  {SITE_CONFIG.supportEmail}
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
