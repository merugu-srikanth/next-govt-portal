import React, { useEffect, useState } from 'react';
import { integrationService } from '../services/integration.service';
import { MarketingSettings } from '../types';
import { Card, Field, Grid, buttonClass, inputClass } from '../components/form';
import { FormSkeleton } from '../components/skeletons';

export const MarketingPage: React.FC = () => {
  const [m, setM] = useState<MarketingSettings | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    integrationService.getMarketing().then((r) => setM(r.data)).catch((e) => setMessage({ ok: false, text: e.message }));
  }, []);

  if (!m) return message ? <p className="text-xs text-slate-500 py-20 text-center">{message.text}</p> : <FormSkeleton />;

  const input = (group: keyof MarketingSettings, key: string, label: string, placeholder = '', type = 'text') => (
    <Field label={label}>
      <input
        type={type}
        className={inputClass}
        placeholder={placeholder}
        value={String((m[group] as Record<string, unknown>)[key] ?? '')}
        onChange={(e) => setM({ ...m, [group]: { ...m[group], [key]: e.target.value } })}
      />
    </Field>
  );
  const toggle = (group: 'announcement' | 'share' | 'ads', label: string) => (
    <label className="flex items-center gap-2 text-xs font-bold">
      <input type="checkbox" checked={m[group].enabled} onChange={(e) => setM({ ...m, [group]: { ...m[group], enabled: e.target.checked } })} />
      {label}
    </label>
  );

  const save = async () => {
    setSaving(true);
    try {
      const res = await integrationService.saveMarketing(m);
      setM(res.data);
      setMessage({ ok: true, text: res.message || 'Saved' });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : 'Failed' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">Marketing &amp; Monetization</h2>
          <p className="text-xs text-slate-500">Changes go live on the public site as soon as you save. Site-wide SEO is under Branding &amp; SEO.</p>
        </div>
        <button type="button" disabled={saving} className={buttonClass.success} onClick={save}>Save and publish</button>
      </div>
      {message && <div role="status" className={`p-3 rounded-xl text-xs font-semibold border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>{message.text}</div>}

      <Card title="Analytics and tracking" hint="Leave empty to disable. Update your privacy policy when you enable tracking.">
        <Grid>
          {input('analytics', 'ga4Id', 'Google Analytics 4 ID', 'G-XXXXXXXXXX')}
          {input('analytics', 'gtmId', 'Google Tag Manager ID', 'GTM-XXXXXXX')}
          {input('analytics', 'metaPixelId', 'Meta Pixel ID', '123456789012345')}
          {input('analytics', 'clarityId', 'Microsoft Clarity ID', 'abcdefghij')}
        </Grid>
      </Card>

      <Card title="Social channels">
        <Grid>
          {input('social', 'whatsappChannel', 'WhatsApp channel', 'https://whatsapp.com/channel/...')}
          {input('social', 'telegramChannel', 'Telegram channel', 'https://t.me/...')}
          {input('social', 'youtube', 'YouTube', 'https://')}
          {input('social', 'instagram', 'Instagram', 'https://')}
          {input('social', 'facebook', 'Facebook', 'https://')}
          {input('social', 'x', 'X (Twitter)', 'https://')}
          {input('social', 'linkedin', 'LinkedIn', 'https://')}
        </Grid>
      </Card>

      <Card title="Announcement bar">
        {toggle('announcement', 'Show announcement')}
        <Grid>
          {input('announcement', 'text', 'Text')}
          {input('announcement', 'link', 'Link', '/govt-jobs or https://')}
          {input('announcement', 'startDate', 'Start date', '', 'date')}
          {input('announcement', 'endDate', 'End date', '', 'date')}
        </Grid>
      </Card>

      <Card title="Job sharing">
        {toggle('share', 'Show share buttons on job pages')}
        <Grid>
          {input('share', 'utmCampaign', 'UTM campaign name')}
          {input('share', 'messageTemplate', 'Message template ({title}, {lastDate})')}
        </Grid>
      </Card>

      <Card title="AdSense">
        {toggle('ads', 'Show ads on job pages')}
        <Grid>
          {input('ads', 'clientId', 'Client ID', 'ca-pub-0000000000000000')}
          {input('ads', 'jobTopSlot', 'Slot: job page top')}
          {input('ads', 'jobMiddleSlot', 'Slot: job page middle')}
          {input('ads', 'jobBottomSlot', 'Slot: job page bottom')}
        </Grid>
      </Card>
    </div>
  );
};
