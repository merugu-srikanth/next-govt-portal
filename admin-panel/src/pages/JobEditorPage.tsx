import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CalendarClock, CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { jobService } from '../services/job.service';
import { integrationService } from '../services/integration.service';
import { useAuth } from '../context/AuthContext';
import { JobNotification, Masters } from '../types';
import { Card, Field, Grid, LinesInput, RowsEditor, buttonClass, inputClass } from '../components/form';
import { RichTextEditor } from '../components/RichTextEditor';
import { DuplicateWarning } from '../components/DuplicateWarning';
import { UpdatesEditor } from '../components/UpdatesEditor';
import { SITE_URL } from '../config';
import { AiJobContext, AiFieldProps } from '../components/AiTools';
import { AiKind } from '../services/ai.service';
import { confirmDialog } from '../components/Dialogs';
import { ScheduleBadge, SchedulePicker, formatIST } from '../components/SchedulePicker';

type Draft = Partial<JobNotification>;

const TABS = ['Basics', 'Dates', 'Vacancy & Pay', 'Eligibility', 'Fee & Selection', 'Links', 'Updates', 'Content', 'SEO', 'Marketing'] as const;
type Tab = (typeof TABS)[number];

const EMPTY: Draft = {
  title: '', organization: '', department: 'Other', orgType: 'Central Govt', state: ['All India'],
  postNames: [], qualifications: [], totalVacancies: 0, status: 'Open', lastDateToApply: '',
  officialApplyUrl: '', officialNotificationPdf: '', descriptionHtml: '', noteHtml: '', overview: '',
  importantDates: [], vacancyDetails: [], ageRelaxation: [], feeDetails: [], faqs: [],
  selectionProcess: [], howToApply: [],
  eligibilityCriteria: { education: '', nationality: '' }, seo: {}, marketing: {}
};

const trimLines = (v?: string[]) => (v || []).map((s) => s.trim()).filter(Boolean);
const splitComma = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean);

/** Text input for comma separated lists; keeps what the user types until focus leaves. */
const CommaInput: React.FC<{ value: string[]; onChange: (v: string[]) => void; placeholder?: string }> = ({ value, onChange, placeholder }) => {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      className={inputClass}
      placeholder={placeholder}
      value={text ?? value.join(', ')}
      onChange={(e) => {
        setText(e.target.value);
        onChange(splitComma(e.target.value));
      }}
      onBlur={() => setText(null)}
    />
  );
};

export const JobEditorPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canPublish = user?.role === 'superadmin' || user?.role === 'admin';

  const [job, setJob] = useState<Draft>(EMPTY);
  const [masters, setMasters] = useState<Masters>({ departments: [], qualifications: [], orgTypes: [] });
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => (TABS as readonly string[]).includes(params.get('tab') || '') ? (params.get('tab') as Tab) : 'Basics');
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // AI history of a job that is not saved yet is kept under this temporary id
  const [draftId] = useState(() => `new-${Date.now()}`);

  const fail = (e: unknown) => setMessage({ ok: false, text: e instanceof Error ? e.message : 'Request failed' });

  const load = async (jobId: string) => {
    const res = await jobService.getJobById(jobId);
    setJob({ ...EMPTY, ...res.data });
    setDirty(false);
  };

  useEffect(() => {
    integrationService.getMasters().then((r) => setMasters(r.data)).catch(fail);
  }, []);

  useEffect(() => {
    if (!id) {
      setJob(EMPTY);
      setLoading(false);
      return;
    }
    setLoading(true);
    load(id).catch(fail).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof JobNotification>(key: K, value: JobNotification[K]) => {
    setJob((j) => ({ ...j, [key]: value }));
    setDirty(true);
  };
  const setSeo = (key: string, value: unknown) => set('seo', { ...job.seo, [key]: value });
  const setMarketing = (key: string, value: string) => set('marketing', { ...job.marketing, [key]: value });
  const setEligibility = (key: string, value: string) =>
    set('eligibilityCriteria', { education: '', nationality: '', ...job.eligibilityCriteria, [key]: value });

  const ai = (field: string, value: string | undefined, onApply: (v: string) => void, kind: AiKind = 'text'): AiFieldProps => ({
    field, value: value || '', kind, onApply
  });
  const aiKey = (key: keyof JobNotification) => ai(key, String(job[key] ?? ''), (v) => set(key, v as never));
  const aiLines = (key: 'postNames' | 'selectionProcess' | 'howToApply') =>
    ai(key, (job[key] || []).join('\n'), (v) => set(key, v.split('\n')), 'lines');

  const slugLocked = Boolean(job.id) && (job.approvalStatus === 'approved' || Boolean(job.hasLiveVersion) || Boolean(job.firstPublishedAt));
  const text = (key: keyof JobNotification, type = 'text', placeholder = '') => (
    <input
      className={inputClass}
      type={type}
      placeholder={placeholder}
      value={String(job[key] ?? '')}
      onChange={(e) => set(key, (type === 'number' ? Number(e.target.value) : e.target.value) as never)}
    />
  );

  const save = async (mode: 'draft' | 'submit' | 'publish' | 'schedule', scheduleFor?: string) => {
    if (!job.title?.trim()) {
      setMessage({ ok: false, text: 'Title is required.' });
      setTab('Basics');
      return;
    }
    const lookalikes = job.possibleDuplicates?.filter((d) => d.approvalStatus !== 'rejected') || [];
    let confirmDuplicate = false;
    if (mode !== 'schedule' && job.scheduledAt) {
      const what = mode === 'publish' ? 'Publish it now instead' : mode === 'draft' ? 'Save as draft' : 'Send for approval';
      if (!(await confirmDialog({ title: 'Remove the schedule?', message: `This job is scheduled for ${formatIST(job.scheduledAt)}. "${what}" removes that schedule.`, confirmText: what, tone: 'warning' }))) return;
    }
    if ((mode === 'publish' || mode === 'schedule') && job.origin === 'ai-scraper' && lookalikes.length) {
      if (!(await confirmDialog({ title: 'Possible duplicate', message: `It looks like "${lookalikes[0].title}".\n\nPublish it anyway as a separate job?`, confirmText: 'Publish anyway', tone: 'warning' }))) return;
      confirmDuplicate = true;
    }
    setSaving(true);
    setMessage(null);
    const payload = {
      confirmDuplicate,
      ...job,
      postNames: trimLines(job.postNames),
      selectionProcess: trimLines(job.selectionProcess),
      howToApply: trimLines(job.howToApply),
      importantDates: (job.importantDates || []).filter((r) => r.event && r.date),
      vacancyDetails: (job.vacancyDetails || []).filter((r) => r.post),
      ageRelaxation: (job.ageRelaxation || []).filter((r) => r.category),
      feeDetails: (job.feeDetails || []).filter((r) => r.category),
      faqs: (job.faqs || []).filter((r) => r.question && r.answer),
      ageLimit: job.minAge && job.maxAge ? `${job.minAge}–${job.maxAge} years` : job.ageLimit,
      saveAsDraft: mode === 'draft',
      publishNow: mode === 'publish',
      ...(mode === 'schedule' ? { scheduleFor } : { cancelSchedule: true })
    };
    try {
      const res = job.id ? await jobService.updateJob(job.id, payload) : await jobService.createJob(payload);
      const blocked = /not (published|scheduled)/.test(res.message || '');
      setMessage({ ok: !blocked, text: res.message || 'Saved' });
      setDirty(false);
      if (!blocked) setScheduling(false);
      if (id) await load(res.data.id);
      else navigate(`/jobs/${res.data.id}/edit`, { replace: true });
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  };

  const resolveUpdate = async (apply: boolean) => {
    try {
      const res = await jobService.resolveIncoming(job.id as string, apply);
      setMessage({ ok: true, text: res.message || 'Done' });
      await load(job.id as string);
    } catch (e) {
      fail(e);
    }
  };

  if (loading) return <p className="text-xs text-slate-500 py-20 text-center">Loading job…</p>;

  const incoming = job.ingest?.incomingUpdate;
  const metaTitle = job.seo?.metaTitle || job.title || '';
  const metaDescription = job.seo?.metaDescription || job.overview || '';

  return (
    <AiJobContext.Provider value={job.id || draftId}>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={job.origin === 'ai-scraper' ? '/ai-inbox' : '/jobs'}
            onClick={async (e) => {
              if (!dirty) return;
              e.preventDefault();
              const to = job.origin === 'ai-scraper' ? '/ai-inbox' : '/jobs';
              if (await confirmDialog({ title: 'Discard unsaved changes?', confirmText: 'Discard', tone: 'danger' })) navigate(to);
            }}
            aria-label="Back"
            className="p-2 rounded-xl border border-slate-200 bg-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h2 className="text-lg font-black text-slate-900 truncate">{job.id ? job.title : 'New job'}</h2>
            <p className="text-[11px] text-slate-500">
              {job.id ? `Status: ${job.approvalStatus}` : 'Not saved yet'}
              {job.hasLiveVersion && ' • previous approved version is live'}
              {dirty && ' • unsaved changes'}
            </p>
            <ScheduleBadge job={job} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {job.approvalStatus === 'approved' && (
            <a className={`${buttonClass.plain} inline-flex items-center gap-1`} href={`${SITE_URL}/jobs/${job.slug}?fresh=${job.approvedAt ? Date.parse(job.approvedAt) : 1}`} target="_blank" rel="noreferrer">
              View live <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {canPublish && (
            <button type="button" disabled={saving} aria-expanded={scheduling} className={`${buttonClass.plain} inline-flex items-center gap-1.5`} onClick={() => setScheduling((v) => !v)}>
              <CalendarClock className="w-3.5 h-3.5 text-violet-600" /> {job.scheduledAt ? 'Change schedule' : 'Schedule'}
            </button>
          )}
          <button type="button" disabled={saving} className={buttonClass.plain} onClick={() => save('draft')}>Save draft</button>
          <button type="button" disabled={saving} className={buttonClass.primary} onClick={() => save('submit')}>Submit for approval</button>
          {canPublish && (
            <button type="button" disabled={saving} className={buttonClass.success} onClick={() => save('publish')}>Publish now</button>
          )}
        </div>
      </div>

      {scheduling && canPublish && (
        <SchedulePicker key={job.scheduledAt || 'new'} value={job.scheduledAt} lastDate={job.lastDateToApply} saving={saving} onClose={() => setScheduling(false)} onSchedule={(iso) => save('schedule', iso)} />
      )}

      {message && (
        <div role="status" className={`p-3 rounded-xl text-xs font-semibold border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
          {message.text}
        </div>
      )}

      <DuplicateWarning items={job.possibleDuplicates} />

      {incoming && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
          <p className="font-bold text-amber-900">The source sent newer data</p>
          <ul className="space-y-1">
            {incoming.changes.map((key) => (
              <li key={key}>
                <strong>{key}:</strong> <span className="break-all">{JSON.stringify((incoming.data as Record<string, unknown>)[key]).slice(0, 220)}</span>
                {incoming.conflicts?.includes(key) && <span className="text-rose-700 font-bold"> (you edited this; your value is kept)</span>}
              </li>
            ))}
          </ul>
          {canPublish && (
            <div className="flex gap-2">
              <button type="button" disabled={dirty} className={buttonClass.success} onClick={() => resolveUpdate(true)}>Apply changes</button>
              <button type="button" className={buttonClass.plain} onClick={() => resolveUpdate(false)}>Dismiss</button>
              {dirty && <span className="self-center text-amber-800">Save your edits first.</span>}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 items-start">
        <div className="xl:col-span-3 space-y-4">
          <div className="flex flex-wrap gap-1 p-1 bg-white rounded-2xl border border-slate-200">
            {TABS.map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${tab === t ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === 'Basics' && (
            <Card title="Basics">
              <Grid>
                <Field label="Title *" wide ai={aiKey('title')}>{text('title')}</Field>
                <Field label="Organization *" ai={aiKey('organization')}>{text('organization')}</Field>
                <Field label="Abbreviation">{text('orgAbbreviation')}</Field>
                <Field label="Department">
                  <select className={inputClass} value={job.department} onChange={(e) => set('department', e.target.value)}>
                    {[...new Set([job.department || 'Other', ...masters.departments])].map((d) => <option key={d}>{d}</option>)}
                  </select>
                </Field>
                <Field label="Organization type">
                  <select className={inputClass} value={job.orgType} onChange={(e) => set('orgType', e.target.value)}>
                    {[...new Set([job.orgType || 'Central Govt', ...masters.orgTypes])].map((d) => <option key={d}>{d}</option>)}
                  </select>
                </Field>
                <Field label="States" hint="Comma separated"><CommaInput value={job.state || []} onChange={(v) => set('state', v)} /></Field>
                <Field label="District">{text('district')}</Field>
                <Field label="Job location" ai={aiKey('jobLocation')}>{text('jobLocation')}</Field>
                <Field label="PIN code" hint="6 digits of the work place. Optional: left empty, the district's post office PIN is used">{text('pinCode', 'text', 'e.g. 500001')}</Field>
                <Field label="Status" hint="Becomes Closed automatically after the last date">
                  <select className={inputClass} value={job.status} onChange={(e) => set('status', e.target.value as JobNotification['status'])}>
                    <option>Open</option><option>Upcoming</option><option>Closed</option>
                  </select>
                </Field>
                <Field label="Post names" hint="One per line" wide ai={aiLines('postNames')}><LinesInput value={job.postNames || []} onChange={(v) => set('postNames', v)} rows={3} /></Field>
              </Grid>
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">Qualifications</p>
                <div className="flex flex-wrap gap-2">
                  {[...new Set([...masters.qualifications, ...(job.qualifications || [])])].map((q) => {
                    const on = job.qualifications?.includes(q);
                    return (
                      <button key={q} type="button" aria-pressed={on} onClick={() => set('qualifications', on ? (job.qualifications || []).filter((x) => x !== q) : [...(job.qualifications || []), q])}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${on ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>
                        {q}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(job.isFeatured)} onChange={(e) => set('isFeatured', e.target.checked)} /> Featured</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(job.isWalkIn)} onChange={(e) => set('isWalkIn', e.target.checked)} /> Walk-in</label>
              </div>
              {job.isWalkIn && (
                <Grid>
                  <Field label="Walk-in interview date">{text('walkInInterviewDate', 'date')}</Field>
                  <Field label="Walk-in venue" ai={aiKey('walkInVenue')}>{text('walkInVenue')}</Field>
                </Grid>
              )}
            </Card>
          )}

          {tab === 'Dates' && (
            <>
              <Card title="Key dates">
                <Grid>
                  <Field label="Notification date">{text('notificationDate', 'date')}</Field>
                  <Field label="Apply start date">{text('applyStartDate', 'date')}</Field>
                  <Field label="Last date to apply *">{text('lastDateToApply', 'date')}</Field>
                  <Field label="Exam date">{text('examDate', 'date')}</Field>
                </Grid>
              </Card>
              <Card title="Schedule table">
                <RowsEditor rows={job.importantDates || []} blank={{ event: '', date: '' }} columns={[{ key: 'event', label: 'Event', grow: true }, { key: 'date', label: 'Date', type: 'date' }]} onChange={(v) => set('importantDates', v)} />
              </Card>
            </>
          )}

          {tab === 'Vacancy & Pay' && (
            <>
              <Card title="Vacancies and pay">
                <Grid>
                  <Field label="Total vacancies" hint="0 = not stated">{text('totalVacancies', 'number')}</Field>
                  <Field label="Salary / pay scale" hint="Write the amount as in the notice, e.g. Rs. 25,000 - 40,000 per month. Google shows pay only when an amount is here" ai={aiKey('salary')}>{text('salary')}</Field>
                </Grid>
              </Card>
              <Card title="Post-wise vacancies">
                <RowsEditor rows={job.vacancyDetails || []} blank={{ post: '', vacancies: 0, qualification: '', payScale: '' }}
                  columns={[{ key: 'post', label: 'Post', grow: true }, { key: 'vacancies', label: 'Vacancies', type: 'number' }, { key: 'qualification', label: 'Qualification', grow: true }, { key: 'payScale', label: 'Pay scale' }]}
                  onChange={(v) => set('vacancyDetails', v)} />
              </Card>
            </>
          )}

          {tab === 'Eligibility' && (
            <>
              <Card title="Eligibility">
                <Grid>
                  <Field label="Education" wide ai={ai('eligibilityCriteria.education', job.eligibilityCriteria?.education, (v) => setEligibility('education', v))}><textarea className={inputClass} rows={3} value={job.eligibilityCriteria?.education || ''} onChange={(e) => setEligibility('education', e.target.value)} /></Field>
                  <Field label="Nationality / domicile" ai={ai('eligibilityCriteria.nationality', job.eligibilityCriteria?.nationality, (v) => setEligibility('nationality', v))}><input className={inputClass} value={job.eligibilityCriteria?.nationality || ''} onChange={(e) => setEligibility('nationality', e.target.value)} /></Field>
                  <Field label="Experience" ai={ai('eligibilityCriteria.experience', job.eligibilityCriteria?.experience, (v) => setEligibility('experience', v))}><input className={inputClass} value={job.eligibilityCriteria?.experience || ''} onChange={(e) => setEligibility('experience', e.target.value)} /></Field>
                  <Field label="Physical standards" wide ai={ai('eligibilityCriteria.physicalStandards', job.eligibilityCriteria?.physicalStandards, (v) => setEligibility('physicalStandards', v))}><input className={inputClass} value={job.eligibilityCriteria?.physicalStandards || ''} onChange={(e) => setEligibility('physicalStandards', e.target.value)} /></Field>
                  <Field label="Minimum age">{text('minAge', 'number')}</Field>
                  <Field label="Maximum age">{text('maxAge', 'number')}</Field>
                </Grid>
              </Card>
              <Card title="Age relaxation">
                <RowsEditor rows={job.ageRelaxation || []} blank={{ category: '', relaxation: '' }} columns={[{ key: 'category', label: 'Category' }, { key: 'relaxation', label: 'Relaxation', grow: true }]} onChange={(v) => set('ageRelaxation', v)} />
              </Card>
            </>
          )}

          {tab === 'Fee & Selection' && (
            <>
              <Card title="Application fee">
                <Field label="Summary" ai={aiKey('applicationFee')}>{text('applicationFee')}</Field>
                <RowsEditor rows={job.feeDetails || []} blank={{ category: '', fee: '' }} columns={[{ key: 'category', label: 'Category' }, { key: 'fee', label: 'Fee', grow: true }]} onChange={(v) => set('feeDetails', v)} />
              </Card>
              <Card title="Selection and application">
                <Grid>
                  <Field label="Selection stages" hint="One per line" ai={aiLines('selectionProcess')}><LinesInput value={job.selectionProcess || []} onChange={(v) => set('selectionProcess', v)} rows={6} /></Field>
                  <Field label="How to apply steps" hint="One per line" ai={aiLines('howToApply')}><LinesInput value={job.howToApply || []} onChange={(v) => set('howToApply', v)} rows={6} /></Field>
                </Grid>
              </Card>
            </>
          )}

          {tab === 'Links' && (
            <Card title="Official links" hint="Use the exact notification and application pages, not a homepage.">
              <Field label="Apply link">{text('officialApplyUrl', 'url', 'https://')}</Field>
              <Field label="Notification PDF">{text('officialNotificationPdf', 'url', 'https://')}</Field>
              <Field label="Official website">{text('officialWebsite', 'url', 'https://')}</Field>
              <Field label="Image URL">{text('imageUrl', 'url', 'https://')}</Field>
            </Card>
          )}

          {tab === 'Updates' && (
            <Card title="Exam updates" hint="Admit card, answer key, result and syllabus links shown on the job page and on the website's update pages.">
              <UpdatesEditor value={job.updates || {}} onChange={(v) => set('updates', v)} />
            </Card>
          )}

          {tab === 'Content' && (
            <>
              <Card title="Short summary" ai={aiKey('overview')}><textarea aria-label="Short summary" className={inputClass} rows={3} value={job.overview || ''} onChange={(e) => set('overview', e.target.value)} /></Card>
              <Card title="Full description" ai={ai('descriptionHtml', job.descriptionHtml, (v) => set('descriptionHtml', v), 'html')} hint="Your own explanation of this notification. It appears first on the job page and makes the page unique.">
                <RichTextEditor label="Full description" value={job.descriptionHtml || ''} onChange={(v) => set('descriptionHtml', v)} />
                {(() => {
                  const words = (job.descriptionHtml || '').replace(/<[^>]*>|&nbsp;/g, ' ').split(/\s+/).filter(Boolean).length;
                  return <p className={`text-[11px] font-semibold ${words >= 300 ? 'text-emerald-700' : 'text-amber-700'}`}>{words} words of your own writing (aim for 300 or more)</p>;
                })()}
              </Card>
              <Card title="Important note for candidates" ai={ai('noteHtml', job.noteHtml, (v) => set('noteHtml', v), 'html')}><RichTextEditor label="Important note" value={job.noteHtml || ''} onChange={(v) => set('noteHtml', v)} /></Card>
              <Card title="FAQs">
                <RowsEditor rows={job.faqs || []} blank={{ question: '', answer: '' }} columns={[{ key: 'question', label: 'Question' }, { key: 'answer', label: 'Answer', grow: true }]} onChange={(v) => set('faqs', v)} />
              </Card>
            </>
          )}

          {tab === 'SEO' && (
            <Card title="Search engine settings" hint="Empty fields are generated from the job details.">
              <Field label={`Meta title (${(job.seo?.metaTitle || '').length}/65)`} ai={ai('seo.metaTitle', job.seo?.metaTitle, (v) => setSeo('metaTitle', v))}><input className={inputClass} value={job.seo?.metaTitle || ''} onChange={(e) => setSeo('metaTitle', e.target.value)} /></Field>
              <Field label={`Meta description (${(job.seo?.metaDescription || '').length}/165)`} ai={ai('seo.metaDescription', job.seo?.metaDescription, (v) => setSeo('metaDescription', v))}><textarea className={inputClass} rows={3} value={job.seo?.metaDescription || ''} onChange={(e) => setSeo('metaDescription', e.target.value)} /></Field>
              <Grid>
                <Field label="Focus keyword" ai={ai('marketing.focusKeyword', job.marketing?.focusKeyword, (v) => setMarketing('focusKeyword', v))}><input className={inputClass} value={job.marketing?.focusKeyword || ''} onChange={(e) => setMarketing('focusKeyword', e.target.value)} /></Field>
                <Field label="Keywords" hint="Comma separated"><CommaInput value={job.seo?.keywords || []} onChange={(v) => setSeo('keywords', v)} /></Field>
                <Field label="URL slug" hint={slugLocked ? 'Locked: this job is already published. Changing its address would create a redirect.' : undefined}>
                  {slugLocked ? <input className={`${inputClass} bg-slate-100 text-slate-500`} value={job.slug || ''} readOnly aria-label="URL slug (locked)" /> : text('slug')}
                </Field>
                <Field label="Canonical path or URL"><input className={inputClass} value={job.seo?.canonicalUrl || ''} onChange={(e) => setSeo('canonicalUrl', e.target.value)} /></Field>
                <Field label="Social title" ai={ai('seo.ogTitle', job.seo?.ogTitle, (v) => setSeo('ogTitle', v))}><input className={inputClass} value={job.seo?.ogTitle || ''} onChange={(e) => setSeo('ogTitle', e.target.value)} /></Field>
                <Field label="Social image URL"><input className={inputClass} value={job.seo?.ogImage || ''} onChange={(e) => setSeo('ogImage', e.target.value)} /></Field>
              </Grid>
              <Field label="Social description" ai={ai('seo.ogDescription', job.seo?.ogDescription, (v) => setSeo('ogDescription', v))}><textarea className={inputClass} rows={2} value={job.seo?.ogDescription || ''} onChange={(e) => setSeo('ogDescription', e.target.value)} /></Field>
              <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={Boolean(job.seo?.noIndex)} onChange={(e) => setSeo('noIndex', e.target.checked)} /> Hide from search engines (noindex)</label>
              {job.marketing?.focusKeyword && (
                <p className="text-[11px] text-slate-500">
                  Focus keyword in title: {metaTitle.toLowerCase().includes(job.marketing.focusKeyword.toLowerCase()) ? 'yes' : 'no'} • in description:{' '}
                  {metaDescription.toLowerCase().includes(job.marketing.focusKeyword.toLowerCase()) ? 'yes' : 'no'}
                </p>
              )}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Google preview</p>
                <p className="text-[11px] text-slate-500 truncate">{SITE_URL}/jobs/{job.slug || '…'}</p>
                <p className="text-base text-blue-800 truncate">{metaTitle || 'Title'}</p>
                <p className="text-xs text-slate-600 line-clamp-2">{metaDescription || 'Description'}</p>
              </div>
            </Card>
          )}

          {tab === 'Marketing' && (
            <Card title="Sharing" hint="Used by the share buttons on the job page.">
              <Field label="Share message" ai={ai('marketing.shareMessage', job.marketing?.shareMessage, (v) => setMarketing('shareMessage', v))} hint="Leave empty to use the global template. {title} and {lastDate} are replaced.">
                <textarea className={inputClass} rows={3} value={job.marketing?.shareMessage || ''} onChange={(e) => setMarketing('shareMessage', e.target.value)} />
              </Field>
              <Field label="UTM campaign" hint="Leave empty to use the global campaign name">
                <input className={inputClass} value={job.marketing?.utmCampaign || ''} onChange={(e) => setMarketing('utmCampaign', e.target.value.replace(/[^\w-]/g, '_'))} />
              </Field>
            </Card>
          )}
        </div>

        <aside className="space-y-4">
          <Card title="Publish checklist" hint="Updated when you save">
            {!job.quality && <p className="text-[11px] text-slate-400">Save once to run the checks.</p>}
            {job.quality && (
              <>
                <p className="text-2xl font-black text-slate-900">{job.quality.score}<span className="text-xs text-slate-400">/100</span></p>
                <ul className="space-y-1.5 text-[11px]">
                  {job.quality.blocking.map((i) => <li key={i} className="flex gap-1.5 text-rose-700"><XCircle className="w-3.5 h-3.5 shrink-0" />{i}</li>)}
                  {job.quality.warnings.map((i) => <li key={i} className="flex gap-1.5 text-amber-700"><AlertTriangle className="w-3.5 h-3.5 shrink-0" />{i}</li>)}
                  {!job.quality.blocking.length && !job.quality.warnings.length && <li className="flex gap-1.5 text-emerald-700"><CheckCircle2 className="w-3.5 h-3.5" />All checks passed</li>}
                </ul>
              </>
            )}
          </Card>
          {job.ingest && (
            <Card title="Source data" hint="Verify against the official notice before publishing">
              <p className="text-[11px] text-slate-600">{job.ingest.sourceName || job.ingest.source}</p>
              {job.ingest.sourceUrl && <a className="block text-[11px] text-blue-700 underline break-all" href={job.ingest.sourceUrl} target="_blank" rel="noreferrer">{job.ingest.sourceUrl}</a>}
              {job.ingest.issues.map((i) => <p key={i} className="text-[11px] text-amber-700">⚠ {i}</p>)}
              <div className="max-h-80 overflow-y-auto space-y-2">
                {Object.entries(job.ingest.evidence).map(([field, quote]) => (
                  <p key={field} className="text-[11px]"><strong>{field}:</strong> <span className="text-slate-500">“{quote}”</span></p>
                ))}
              </div>
            </Card>
          )}
          {Boolean(job.sourceHistory?.length) && (
            <Card title="History" hint="Scraper deliveries and admin actions">
              <ol className="max-h-72 overflow-y-auto space-y-1.5">
                {[...(job.sourceHistory || [])].reverse().map((e, i) => (
                  <li key={i} className="text-[11px] text-slate-600">
                    <strong>{e.event.replace(/_/g, ' ')}</strong> • {new Date(e.at).toLocaleString()}
                    {(e.by || e.source) && <span className="text-slate-400"> • {e.by || e.source}</span>}
                    {Boolean(e.fields?.length) && <span className="block text-slate-400 break-words">{e.fields?.join(', ')}</span>}
                    {e.sourceUrl && <a className="block text-blue-700 underline break-all" href={e.sourceUrl} target="_blank" rel="noreferrer">{e.sourceUrl}</a>}
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </aside>
      </div>
    </div>
    </AiJobContext.Provider>
  );
};
