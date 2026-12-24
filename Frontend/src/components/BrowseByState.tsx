import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight, MapPin } from 'lucide-react';
import { mapStateSlug } from '@/lib/card-job';

const STATES = ['Telangana', 'Andhra Pradesh', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'Bihar', 'Delhi'];

/** The most visited states, each opening its own page. */
export default function BrowseByState({ byState, allIndia }: { byState: Record<string, number>; allIndia: number }) {
  return (
    <>
      <div className="ga-row">
        <h2 className="ga-title">
          <span>Browse Jobs by State</span>
        </h2>
        <Link href="/jobs-by-state" className="ga-more">
          <span>View All 28 States</span> <ArrowRight aria-hidden />
        </Link>
      </div>
      <p className="ga-sub"><b>Location Wise</b> State Government Notifications &amp; Regional PSC Guides</p>
      <div className="ga-tiles ga-tiles-wide">
        {STATES.map((name) => {
          const slug = mapStateSlug(name);
          const local = byState[slug] || 0;
          return (
            <Link key={slug} href={`/jobs-by-state/${slug}`} prefetch={false} className="ga-tile">
              <span className="ga-ico"><MapPin aria-hidden /></span>
              <span className="ga-tile-label">
                {name}
                <small>{local > 0 ? `${local} State + ${allIndia} Central` : `${allIndia} All-India`}</small>
              </span>
              <ChevronRight className="ga-chevron" aria-hidden />
            </Link>
          );
        })}
      </div>
      <Link href="/jobs-by-state" className="ga-wide">More States: 28 States &amp; 8 UTs <ArrowRight aria-hidden /></Link>
    </>
  );
}
