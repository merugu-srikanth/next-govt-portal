'use client';

import { startPageLoad } from '@/components/skeletons/page-load';
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, GraduationCap, MapPin, Search } from 'lucide-react';
import Dropdown from './Dropdown';
import { useSiteSettings } from '../SiteSettingsProvider';
import { MAP_STATES } from '@/lib/india-states';
import { findJobsHref, qualificationItems } from '@/lib/browse-links';

/** Line drawing of a government building, from the approved mobile design. */
function Building() {
  return (
    <svg className="ga-building" viewBox="0 0 165 100" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 95V68h157v27M36 68V52h92v16M60 52V40h43v12M61 40Q61 24 81 16Q102 24 102 40ZM81 16V2l14 4-14 4M55 42h53M32 56h100M9 73h150M23 68V56Q30 40 37 56M126 56Q134 40 141 56V68" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={`M${11 + 9 * i} 76v18`} />
      ))}
    </svg>
  );
}

/** Job search at the top of the home page. */
export default function SearchHero({ onClosingSoon }: { onClosingSoon: () => void }) {
  const router = useRouter();
  const go = (href: string) => {
    startPageLoad(href);
    router.push(href);
  };
  const { taxonomies } = useSiteSettings();
  const [words, setWords] = useState('');
  const [state, setState] = useState('');
  const [qual, setQual] = useState('');

  const states = useMemo(() => [...MAP_STATES].sort((a, b) => a.name.localeCompare(b.name)), []);
  const quals = useMemo(() => qualificationItems(taxonomies), [taxonomies]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = states.find((x) => x.slug === state);
    const q = quals.find((x) => x.slug === qual);
    go(findJobsHref(words, s ? { label: s.name, slug: s.slug } : null, q ?? null));
  };

  return (
    <form role="search" className="ga-hero" onSubmit={submit} aria-label="Find government jobs">
      <Building />
      <div className="ga-hero-title">Find your govt job</div>
      <div className="ga-hero-fields">
        <label className="ga-field ga-field-q">
          <Search aria-hidden />
          <input
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={words}
            onChange={(e) => setWords(e.target.value)}
            placeholder="Job title or department"
            aria-label="Job title or department"
          />
        </label>
        <Dropdown
          label="State or UT"
          value={state}
          onChange={setState}
          icon={<MapPin className="ga-field-icon" aria-hidden />}
          className="ga-field"
          options={[{ value: '', label: 'All states' }, ...states.map((s) => ({ value: s.slug, label: s.name }))]}
        />
        <Dropdown
          label="Qualification"
          value={qual}
          onChange={setQual}
          icon={<GraduationCap className="ga-field-icon" aria-hidden />}
          className="ga-field"
          options={[{ value: '', label: 'Qualification' }, ...quals.map((q) => ({ value: q.slug, label: q.label, hint: `${q.count}` }))]}
        />
        <button type="submit" className="ga-find">
          Find jobs <ArrowRight aria-hidden />
        </button>
      </div>
      <div className="ga-hero-links">
        <span>Quick links</span>
        <Link href="/jobs-by-department" prefetch={false}>Central jobs</Link>
        <Link href="/walk-in-jobs" prefetch={false}>Walk-ins</Link>
        <Link href="/internships" prefetch={false}>Internships</Link>
        <button type="button" onClick={onClosingSoon}>Closing soon</button>
      </div>
    </form>
  );
}
