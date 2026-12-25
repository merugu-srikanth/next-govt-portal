'use client';

import React from 'react';
import type { MarketingSettings } from '@/types/marketing';
import { ICON } from './ShareBar';
import { useSiteSettings } from './SiteSettingsProvider';

/** Brand shapes (simple-icons, CC0) on a 24x24 grid; the rest come from the share row. */
const INSTAGRAM =
  'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z';
const YOUTUBE =
  'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z';
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452z';

const CHANNELS: Array<[keyof MarketingSettings['social'], string, string, string]> = [
  ['instagram', 'Instagram', 'linear-gradient(45deg,#f58529,#dd2a7b 50%,#8134af)', INSTAGRAM],
  ['facebook', 'Facebook', '#1877f2', ICON.facebook],
  ['youtube', 'YouTube', '#ff0000', YOUTUBE],
  ['whatsappChannel', 'WhatsApp', '#1fa855', ICON.whatsapp],
  ['telegramChannel', 'Telegram', '#229ed9', ICON.telegram],
  ['x', 'X', '#0f1419', ICON.x],
  ['linkedin', 'LinkedIn', '#0a66c2', LINKEDIN]
];

/** The site's own channels, as set in the admin panel. Channels without a link are left out. */
export default function SocialLinks({ title }: { title: string }) {
  const { social } = useSiteSettings().marketing;
  const links = CHANNELS.filter(([key]) => social[key]);
  if (!links.length) return null;
  return (
    <div className="pt-1">
      <b className="block text-xs mb-2">{title}</b>
      <div className="flex flex-wrap gap-2.5">
        {links.map(([key, label, color, icon]) => (
          <a
            key={key}
            href={social[key]}
            target="_blank"
            rel="noopener noreferrer"
            title={`Follow us on ${label}`}
            aria-label={`Follow us on ${label}`}
            data-track="social_follow"
            data-label={label}
            className="w-10 h-10 rounded-full !flex items-center !justify-center text-white transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            style={{ background: color }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden><path d={icon} /></svg>
          </a>
        ))}
      </div>
    </div>
  );
}
