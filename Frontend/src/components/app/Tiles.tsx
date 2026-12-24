import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';

type Icon = React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

export interface Tile {
  label: string;
  icon?: Icon;
  /** 3D picture used instead of the icon. */
  image?: string;
  hint?: string;
  href?: string;
  /** For choices that act on this page (e.g. show the "Closing soon" list) instead of opening another. */
  onClick?: () => void;
}

/** Section title with an optional "View all". Not an <h2>: the page's own headings stay as they are. */
export function SectionTitle({ children, href, more = 'View all', label }: { children: React.ReactNode; href?: string; more?: string; label?: string }) {
  return (
    <div className="ga-row">
      <div role="heading" aria-level={2} className="ga-title">{children}</div>
      {href && (
        <Link href={href} className="ga-more" aria-label={label}>
          {more} <ArrowRight aria-hidden />
        </Link>
      )}
    </div>
  );
}

/** Two-column coloured link cards (three or four columns on tablets). */
export function Tiles({ items, wide = false }: { items: Tile[]; wide?: boolean }) {
  return (
    <div className={`ga-tiles ${wide ? 'ga-tiles-wide' : ''}`}>
      {items.map(({ label, icon: Icon, image, hint, href, onClick }) => {
        const body = (
          <>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" width={46} height={46} loading="lazy" decoding="async" className="ga-3d" />
            ) : Icon ? (
              <span className="ga-ico"><Icon aria-hidden /></span>
            ) : null}
            <span className="ga-tile-label" data-long={label.length > 13 && !label.includes(' ') ? '' : undefined}>
              {label}
              {hint && <small>{hint}</small>}
            </span>
            <ChevronRight className="ga-chevron" aria-hidden />
          </>
        );
        return href ? (
          <Link key={label} href={href} prefetch={false} className="ga-tile">{body}</Link>
        ) : (
          <button key={label} type="button" onClick={onClick} className="ga-tile">{body}</button>
        );
      })}
    </div>
  );
}
