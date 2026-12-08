'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin } from 'lucide-react';
import { JobNotification } from '@/types/job';
import { MAP_STATES, findMapState } from '@/lib/india-states';

/**
 * Map of India (amCharts, India 2023 state boundaries). Each State / UT is shaded by how many
 * notifications name it; clicking one opens the jobs list filtered to that state.
 */
export default function IndiaStateMap({ jobs }: { jobs: JobNotification[] }) {
  const router = useRouter();
  const chartRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const job of jobs) {
      const seen = new Set<string>();
      for (const name of job.state || []) {
        const st = findMapState(name);
        if (st && !seen.has(st.slug)) {
          seen.add(st.slug);
          map.set(st.slug, (map.get(st.slug) || 0) + 1);
        }
      }
    }
    return map;
  }, [jobs]);

  const allIndia = useMemo(
    () => jobs.filter((j) => (j.state || []).some((s) => /all\s*india|central/i.test(s))).length,
    [jobs]
  );

  // The map library is heavy: load it on the visitor's first interaction (mouse, touch, scroll, key)
  // and the map box is on screen, so it never slows the first paint.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    let visible = false;
    let settled = false;
    const go = () => visible && settled && setReady(true);
    const settle = () => { settled = true; go(); cleanupEvents(); };
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'] as const;
    const cleanupEvents = () => events.forEach((e) => window.removeEventListener(e, settle));
    events.forEach((e) => window.addEventListener(e, settle, { once: true, passive: true }));
    const io = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { visible = true; go(); io.disconnect(); }
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => { cleanupEvents(); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let disposed = false;
    let root: { dispose(): void } | null = null;

    (async () => {
      const [am5, am5map, geo] = await Promise.all([
        import('@amcharts/amcharts5'),
        import('@amcharts/amcharts5/map'),
        import('@amcharts/amcharts5-geodata/india2023Low')
      ]);
      if (disposed || !chartRef.current) return;

      const css = getComputedStyle(document.documentElement);
      const navy = css.getPropertyValue('--primary-navy').trim() || '#0b2545';
      const saffron = css.getPropertyValue('--accent-saffron').trim() || '#f97316';

      const r = am5.Root.new(chartRef.current);
      root = r;
      const chart = r.container.children.push(
        am5map.MapChart.new(r, {
          panX: 'none',
          panY: 'none',
          wheelX: 'none',
          wheelY: 'none',
          pinchZoom: false,
          projection: am5map.geoMercator()
        })
      );

      const series = chart.series.push(
        am5map.MapPolygonSeries.new(r, { geoJSON: geo.default, valueField: 'value', calculateAggregates: true })
      );
      series.mapPolygons.template.setAll({
        tooltipText: '{name}\n{jobsLabel}',
        interactive: true,
        cursorOverStyle: 'pointer',
        fill: am5.color('#e2e8f0'),
        stroke: am5.color('#ffffff'),
        strokeWidth: 0.7
      });
      series.mapPolygons.template.events.on('click', (ev) => {
        const item = ev.target.dataItem as { get(key: 'id'): unknown } | undefined;
        const st = MAP_STATES.find((m) => m.amId === item?.get('id'));
        if (st) router.push(`/govt-jobs?state=${st.slug}`);
      });

      series.mapPolygons.template.states.create('hover', { fill: am5.color(saffron) });
      series.set('heatRules', [
        {
          target: series.mapPolygons.template,
          dataField: 'value',
          min: am5.color('#93c5fd'),
          max: am5.color(navy),
          key: 'fill'
        }
      ]);
      series.data.setAll(
        MAP_STATES.map((st) => {
          const n = counts.get(st.slug) || 0;
          return {
            id: st.amId,
            jobsLabel: n === 0 ? 'No notifications now' : `${n} notification${n === 1 ? '' : 's'} — click to view`,
            ...(n > 0 ? { value: n } : {})
          };
        })
      );
      setLoaded(true);
    })().catch((e) => console.error('India map failed to load', e));

    return () => {
      disposed = true;
      root?.dispose();
    };
  }, [counts, router, ready]);

  return (
    <div className="w-full max-w-[360px] bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <MapPin className="w-4 h-4" style={{ color: 'var(--accent-saffron)' }} />
          Jobs by State
        </span>
        <span className="text-[11px] font-semibold text-slate-500">Click a state</span>
      </div>

      <div className="relative">
        <div ref={chartRef} className="w-full h-[340px]" aria-hidden="true" />
        {!loaded && (
          <button
            type="button"
            onClick={() => setReady(true)}
            className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-600"
          >
            {ready ? 'Loading map…' : 'Show India map'}
          </button>
        )}
      </div>

      {/* The same choices as plain links, for keyboards, screen readers and search engines. */}
      <nav aria-label="Government jobs by state" className="sr-only">
        <ul>
          {MAP_STATES.map((st) => (
            <li key={st.slug}>
              <Link href={`/govt-jobs?state=${st.slug}`} prefetch={false}>
                {st.name} government jobs ({counts.get(st.slug) || 0})
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--primary-navy)' }} /> More jobs
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-blue-300" style={{ background: '#93c5fd' }} /> Few jobs
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-slate-200" /> None now
        </span>
      </div>

      <Link
        href="/govt-jobs"
        className="mt-2.5 flex items-center justify-between text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition"
      >
        <span>All India (central) jobs</span>
        <span className="font-bold" style={{ color: 'var(--primary-blue)' }}>
          {allIndia} jobs →
        </span>
      </Link>
    </div>
  );
}
