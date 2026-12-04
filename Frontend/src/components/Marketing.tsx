import React from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { Megaphone } from 'lucide-react';
import { MarketingSettings } from '@/types/marketing';
import { todayIST } from '@/lib/site-config';

/** Analytics tags configured in the admin panel. IDs are format-checked by the API. */
export function AnalyticsScripts({ analytics }: { analytics: MarketingSettings['analytics'] }) {
  const { ga4Id, gtmId, metaPixelId, clarityId } = analytics;
  return (
    <>
      {ga4Id && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga4Id}');`}
          </Script>
        </>
      )}
      {gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}
      {clarityId && (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}
    </>
  );
}

export function AnnouncementBar({ announcement }: { announcement: MarketingSettings['announcement'] }) {
  const today = todayIST();
  const { enabled, text, link, startDate, endDate } = announcement;
  if (!enabled || !text || (startDate && today < startDate) || (endDate && today > endDate)) return null;

  const content = (
    <span className="inline-flex items-center justify-center gap-2">
      <Megaphone className="w-3.5 h-3.5 shrink-0" />
      {text}
    </span>
  );
  const className = 'block text-center text-xs font-bold text-white bg-orange-600 px-4 py-2 no-print';
  if (!link) return <div className={className}>{content}</div>;
  return (
    <Link href={link} className={`${className} hover:bg-orange-700`} data-track="announcement_click">
      {content}
    </Link>
  );
}

const CHANNELS: Array<[keyof MarketingSettings['social'], string]> = [
  ['whatsappChannel', 'WhatsApp'], ['telegramChannel', 'Telegram'], ['youtube', 'YouTube'],
  ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['x', 'X'], ['linkedin', 'LinkedIn']
];

export function SocialLinks({ social, title }: { social: MarketingSettings['social']; title?: string }) {
  const links = CHANNELS.filter(([key]) => social[key]);
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-3 no-print">
      {title && <span className="text-xs font-bold">{title}</span>}
      {links.map(([key, label]) => (
        <a key={key} href={social[key]} target="_blank" rel="noopener noreferrer" data-track="social_follow" data-label={label}
          className="text-xs font-bold px-3 py-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700">
          {label}
        </a>
      ))}
    </div>
  );
}
