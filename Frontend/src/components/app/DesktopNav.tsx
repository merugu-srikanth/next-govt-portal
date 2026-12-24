'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, ChevronDown } from 'lucide-react';
import { normalizePath } from '@/lib/site-config';
import { InstallMenuItem } from './InstallApp';
import { openSavedJobs, useSavedJobs } from '@/lib/saved-jobs';

export interface NavLink {
  label: string;
  href: string;
}

/** A menu whose links are always in the page, so every section stays linked from every page. */
function Menu({ label, groups, active, note }: { label: string; groups: { title?: string; links: NavLink[] }[]; active: boolean; note?: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  return (
    <div
      ref={box}
      className="ga-menu"
      data-open={open || undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        setOpen(false);
        box.current?.querySelector('button')?.focus();
      }}
    >
      <button type="button" aria-expanded={open} className={`ga-navlink ${active ? 'on' : ''}`} onClick={(e) => setOpen((v) => (e.detail && window.matchMedia('(hover: hover)').matches ? true : !v))}>
        {label} <ChevronDown aria-hidden />
      </button>
      <div className="ga-menu-panel" data-cols={groups.length}>
        {groups.map((g) => (
          <div key={g.title ?? label}>
            {g.title && <p>{g.title}</p>}
            {g.links.map((l) => (
              <Link key={l.href} href={l.href} prefetch={false} onClick={() => setOpen(false)}>{l.label}</Link>
            ))}
          </div>
        ))}
        {note && <q>{note}</q>}
        {note !== undefined && <InstallMenuItem className="ga-install-item" />}
      </div>
    </div>
  );
}

/** Menu bar for screens of 1024px and wider. `items` is the menu saved in the admin panel. */
export default function DesktopNav({ items, exams, quick, quote }: { items: NavLink[]; exams: NavLink[]; quick: NavLink[]; quote?: string }) {
  const path = normalizePath(usePathname() || '/');
  const saved = useSavedJobs().length;
  const isOn = (l: NavLink) => normalizePath(l.href) === path;

  const first = ['/', '/govt-jobs', '/jobs-by-state'].flatMap((href) => items.filter((i) => normalizePath(i.href) === href).slice(0, 1));
  const isExam = (l: NavLink) => exams.some((e) => normalizePath(e.href) === normalizePath(l.href));
  const rest = items.filter((i) => !first.includes(i) && !isExam(i));

  return (
    <nav aria-label="Primary navigation" className="ga-desknav">
      {first.map((l) => (
        <Link key={l.href} href={l.href} aria-current={isOn(l) ? 'page' : undefined} className={`ga-navlink ${isOn(l) ? 'on' : ''}`}>{l.label}</Link>
      ))}
      <Menu label="Exams" groups={[{ links: exams }]} active={exams.some(isOn)} />
      <button type="button" className="ga-navlink" aria-haspopup="dialog" onClick={openSavedJobs}>
        <Bookmark aria-hidden /> Saved {saved > 0 && <i key={saved} className="ga-count">{saved}</i>}
      </button>
      <Menu
        label="More"
        note={quote}
        active={rest.some(isOn)}
        groups={[
          { title: 'Jobs', links: rest },
          { title: 'Popular', links: quick },
          {
            title: 'About the portal',
            links: [
              { label: 'About us', href: '/about' },
              { label: 'Editorial policy', href: '/editorial-policy' },
              { label: 'Contact', href: '/contact' }
            ]
          }
        ]}
      />
    </nav>
  );
}
