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

export const DEFAULT_MARKETING: MarketingSettings = {
  analytics: { ga4Id: '', gtmId: '', metaPixelId: '', clarityId: '' },
  social: {
    whatsappChannel: '', telegramChannel: '', youtube: 'https://www.youtube.com/@govtcareeralerts',
    instagram: 'https://www.instagram.com/govtcareeralerts/', facebook: 'https://www.facebook.com/govtcareeralerts', x: '', linkedin: ''
  },
  announcement: { enabled: false, text: '', link: '', startDate: '', endDate: '' },
  share: { enabled: true, utmCampaign: 'job_share', messageTemplate: '{title} - Last date: {lastDate}' },
  ads: { enabled: false, clientId: '', jobTopSlot: '', jobMiddleSlot: '', jobBottomSlot: '' }
};
