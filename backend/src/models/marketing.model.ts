import { JsonStore } from '../utils/json-store';
import { cleanText, cleanUrl } from '../utils/sanitize';
import { toIsoDate } from '../utils/dates';

/** Public by design: everything here is rendered on the enduser site. */
export interface MarketingSettings {
  analytics: { ga4Id: string; gtmId: string; metaPixelId: string; clarityId: string };
  social: {
    whatsappChannel: string; telegramChannel: string; youtube: string;
    instagram: string; facebook: string; x: string; linkedin: string;
  };
  announcement: { enabled: boolean; text: string; link: string; startDate: string; endDate: string };
  share: { enabled: boolean; utmCampaign: string; messageTemplate: string };
  ads: { enabled: boolean; clientId: string; jobTopSlot: string; jobMiddleSlot: string; jobBottomSlot: string };
}

const FILE = 'marketing.json';

const DEFAULTS: MarketingSettings = {
  analytics: { ga4Id: '', gtmId: '', metaPixelId: '', clarityId: '' },
  social: {
    whatsappChannel: '', telegramChannel: '', youtube: 'https://www.youtube.com/@govtcareeralerts',
    instagram: 'https://www.instagram.com/govtcareeralerts/', facebook: 'https://www.facebook.com/govtcareeralerts', x: '', linkedin: ''
  },
  announcement: { enabled: false, text: '', link: '', startDate: '', endDate: '' },
  share: { enabled: true, utmCampaign: 'job_share', messageTemplate: '{title} - Last date: {lastDate}' },
  ads: { enabled: false, clientId: '', jobTopSlot: '', jobMiddleSlot: '', jobBottomSlot: '' }
};

// IDs end up inside <script> tags, so each must match its exact format
const ID_RULES: Array<[keyof MarketingSettings, string, RegExp, string]> = [
  ['analytics', 'ga4Id', /^G-[A-Z0-9]{4,20}$/, 'GA4 ID looks like G-XXXXXXXXXX'],
  ['analytics', 'gtmId', /^GTM-[A-Z0-9]{4,12}$/, 'GTM ID looks like GTM-XXXXXXX'],
  ['analytics', 'metaPixelId', /^\d{8,20}$/, 'Meta Pixel ID is digits only'],
  ['analytics', 'clarityId', /^[a-z0-9]{6,20}$/, 'Clarity ID is lowercase letters and digits'],
  ['ads', 'clientId', /^ca-pub-\d{10,20}$/, 'AdSense client ID looks like ca-pub-1234567890123456'],
  ['ads', 'jobTopSlot', /^\d{6,20}$/, 'Ad slot IDs are digits only'],
  ['ads', 'jobMiddleSlot', /^\d{6,20}$/, 'Ad slot IDs are digits only'],
  ['ads', 'jobBottomSlot', /^\d{6,20}$/, 'Ad slot IDs are digits only']
];

export class MarketingModel {
  public static get(): MarketingSettings {
    const stored = JsonStore.read<Partial<MarketingSettings>>(FILE, () => DEFAULTS);
    return {
      analytics: { ...DEFAULTS.analytics, ...stored.analytics },
      // Nothing filled in yet: show the site's own channels. Once any link is saved, the saved ones are used as they are.
      social: Object.values(stored.social ?? {}).some(Boolean) ? { ...DEFAULTS.social, ...stored.social } : { ...DEFAULTS.social },
      announcement: { ...DEFAULTS.announcement, ...stored.announcement },
      share: { ...DEFAULTS.share, ...stored.share },
      ads: { ...DEFAULTS.ads, ...stored.ads }
    };
  }

  public static save(patch: Partial<MarketingSettings>): MarketingSettings {
    const c = this.get();
    const a = { ...c.analytics, ...patch.analytics };
    const s = { ...c.social, ...patch.social };
    const n = { ...c.announcement, ...patch.announcement };
    const sh = { ...c.share, ...patch.share };
    const ad = { ...c.ads, ...patch.ads };
    const t = (v: unknown, max = 40) => cleanText(v, max);
    const link = typeof n.link === 'string' ? n.link.trim() : '';

    const next: MarketingSettings = {
      analytics: { ga4Id: t(a.ga4Id), gtmId: t(a.gtmId), metaPixelId: t(a.metaPixelId), clarityId: t(a.clarityId) },
      social: {
        whatsappChannel: cleanUrl(s.whatsappChannel), telegramChannel: cleanUrl(s.telegramChannel),
        youtube: cleanUrl(s.youtube), instagram: cleanUrl(s.instagram), facebook: cleanUrl(s.facebook),
        x: cleanUrl(s.x), linkedin: cleanUrl(s.linkedin)
      },
      announcement: {
        enabled: n.enabled === true,
        text: t(n.text, 200),
        link: /^\/(?!\/)/.test(link) ? link : cleanUrl(link),
        startDate: toIsoDate(n.startDate),
        endDate: toIsoDate(n.endDate)
      },
      share: {
        enabled: sh.enabled !== false,
        utmCampaign: t(sh.utmCampaign, 60).replace(/[^\w-]/g, '_'),
        messageTemplate: t(sh.messageTemplate, 300)
      },
      ads: {
        enabled: ad.enabled === true, clientId: t(ad.clientId),
        jobTopSlot: t(ad.jobTopSlot), jobMiddleSlot: t(ad.jobMiddleSlot), jobBottomSlot: t(ad.jobBottomSlot)
      }
    };

    for (const [group, key, rule, message] of ID_RULES) {
      const value = (next[group] as unknown as Record<string, string>)[key];
      if (value && !rule.test(value)) throw new Error(message);
    }

    JsonStore.write(FILE, next);
    return next;
  }
}
