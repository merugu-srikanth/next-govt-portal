import React, { useEffect, useState } from 'react';
import { FormSkeleton } from '../components/skeletons';
import { integrationService } from '../services/integration.service';
import { AutomationSettings, Masters } from '../types';
import { Card, Field, Grid, LinesInput, buttonClass, inputClass } from '../components/form';
import { API_URL } from '../config';
import { confirmDialog } from '../components/Dialogs';

export const IntegrationsPage: React.FC = () => {
  const [settings, setSettings] = useState<AutomationSettings | null>(null);
  const [masters, setMasters] = useState<Masters | null>(null);
  const [keyName, setKeyName] = useState('AI scraping tool');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([integrationService.getAutomation(), integrationService.getMasters()])
      .then(([a, m]) => {
        setSettings(a.data);
        setMasters(m.data);
      })
      .catch((e) => setMessage(e.message));
  }, []);

  const act = async <T,>(work: () => Promise<{ data: T; message?: string }>, apply: (data: T) => void) => {
    try {
      const res = await work();
      apply(res.data);
      setMessage(res.message || 'Saved');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Failed');
    }
  };

  if (!settings || !masters) return message ? <p className="text-xs text-slate-500 py-20 text-center">{message}</p> : <FormSkeleton />;

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-black text-slate-900">AI Source &amp; Categories</h2>
        <p className="text-xs text-slate-500">How scraped jobs arrive, the API keys, and the category lists used everywhere.</p>
      </div>
      {message && <div role="status" className="p-3 rounded-xl text-xs font-semibold border bg-blue-50 border-blue-200 text-blue-900">{message}</div>}

      <Card title="Publishing rule">
        <p className="text-xs text-slate-600">
          Every scraped job arrives as <strong>pending</strong> and stays hidden until an admin or super admin approves it.
          There is no automatic publishing.
        </p>
      </Card>

      <Card title="API keys" hint={`Scraper settings: PORTAL_API_URL=${API_URL} and PORTAL_API_KEY=<key>`}>
        {settings.envKeyConfigured && <p className="text-[11px] text-emerald-700 font-semibold">A key is also set in backend/.env (INGEST_API_KEY).</p>}
        {settings.keys.map((k) => (
          <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 rounded-xl px-3 py-2 text-xs">
            <span><strong>{k.name}</strong> <code className="text-slate-500">{k.preview}</code></span>
            <span className="text-[11px] text-slate-400">{k.lastUsedAt ? `Last used ${new Date(k.lastUsedAt).toLocaleString()}` : 'Never used'}</span>
            <button type="button" className={buttonClass.danger} onClick={async () => (await confirmDialog({ title: 'Revoke this key?', message: 'Anything using it stops working at once.', confirmText: 'Revoke', tone: 'danger' })) && act(() => integrationService.revokeKey(k.id), setSettings)}>Revoke</button>
          </div>
        ))}
        <div className="flex gap-2">
          <input aria-label="Key name" className={inputClass} value={keyName} onChange={(e) => setKeyName(e.target.value)} />
          <button type="button" className={`${buttonClass.primary} shrink-0`} onClick={() => act(() => integrationService.createKey(keyName), (d) => { setNewKey(d.key); setSettings(d.settings); })}>Create key</button>
        </div>
        {newKey && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1">
            <p className="font-bold text-amber-900">Copy this key now. It is not shown again.</p>
            <code className="block break-all select-all">{newKey}</code>
          </div>
        )}
        <p className="text-[11px] text-slate-500">
          Field list for integrators: <a className="text-blue-700 underline" href={`${API_URL}/public/ingest/schema`} target="_blank" rel="noreferrer">{API_URL}/public/ingest/schema</a>
        </p>
      </Card>

      <Card title="Recent deliveries">
        {settings.logs.length === 0 && <p className="text-[11px] text-slate-400">No data received yet.</p>}
        <div className="max-h-64 overflow-y-auto space-y-1">
          {settings.logs.map((l, i) => (
            <p key={i} className="text-[11px] text-slate-600">
              {new Date(l.at).toLocaleString()} • <strong>{l.source}</strong> • received {l.received}, new {l.created}, updated {l.updated}, duplicates {l.duplicates ?? 0}, possible duplicates {l.possibleDuplicates ?? 0}, refused {l.invalid ?? 0}, unchanged/ignored {l.skipped}
            </p>
          ))}
        </div>
      </Card>

      <Card title="Categories" hint="One per line. Used by the job editor, filters and scraper mapping.">
        <Grid>
          <Field label="Departments"><LinesInput rows={10} value={masters.departments} onChange={(v) => setMasters({ ...masters, departments: v })} /></Field>
          <Field label="Qualifications"><LinesInput rows={10} value={masters.qualifications} onChange={(v) => setMasters({ ...masters, qualifications: v })} /></Field>
          <Field label="Organization types"><LinesInput rows={6} value={masters.orgTypes} onChange={(v) => setMasters({ ...masters, orgTypes: v })} /></Field>
        </Grid>
        <button type="button" className={buttonClass.primary} onClick={() => act(() => integrationService.saveMasters(masters), setMasters)}>Save categories</button>
      </Card>
    </div>
  );
};
