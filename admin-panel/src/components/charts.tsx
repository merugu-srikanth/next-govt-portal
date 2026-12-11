import React, { useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

/** One palette for every chart in the panel. */
export const CHART = {
  blue: '#2563eb',
  green: '#059669',
  amber: '#d97706',
  rose: '#e11d48',
  violet: '#7c3aed',
  slate: '#64748b',
  cyan: '#0891b2',
  grid: '#e2e8f0'
};

const fmt = (n: number) => n.toLocaleString('en-IN');

type Tone = 'blue' | 'green' | 'amber' | 'rose' | 'violet' | 'slate' | 'cyan';
const TONES: Record<Tone, { ring: string; icon: string; text: string }> = {
  blue: { ring: 'ring-blue-500', icon: 'bg-blue-50 text-blue-600', text: 'text-blue-700' },
  green: { ring: 'ring-emerald-500', icon: 'bg-emerald-50 text-emerald-600', text: 'text-emerald-700' },
  amber: { ring: 'ring-amber-500', icon: 'bg-amber-50 text-amber-600', text: 'text-amber-700' },
  rose: { ring: 'ring-rose-500', icon: 'bg-rose-50 text-rose-600', text: 'text-rose-700' },
  violet: { ring: 'ring-violet-500', icon: 'bg-violet-50 text-violet-600', text: 'text-violet-700' },
  slate: { ring: 'ring-slate-500', icon: 'bg-slate-100 text-slate-600', text: 'text-slate-700' },
  cyan: { ring: 'ring-cyan-500', icon: 'bg-cyan-50 text-cyan-600', text: 'text-cyan-700' }
};

/** A number with a label; clickable when it applies a filter. */
export const KpiCard: React.FC<{
  label: string;
  value: number | string;
  sub?: React.ReactNode;
  icon: LucideIcon;
  tone?: Tone;
  active?: boolean;
  onClick?: () => void;
  loading?: boolean;
}> = ({ label, value, sub, icon: Icon, tone = 'blue', active, onClick, loading }) => {
  const t = TONES[tone];
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs transition ${
        onClick ? 'hover:shadow-md hover:-translate-y-0.5 cursor-pointer' : ''
      } ${active ? `ring-2 ${t.ring}` : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
        <span className={`p-2 rounded-xl ${t.icon}`}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div className="mt-1.5 text-2xl font-black text-slate-900 tracking-tight tabular-nums">
        {loading ? <span className="inline-block w-12 h-6 rounded bg-slate-100 animate-pulse" /> : typeof value === 'number' ? fmt(value) : value}
      </div>
      {sub && <div className="mt-0.5 text-[11px] font-semibold text-slate-500">{sub}</div>}
    </Tag>
  );
};

/** White card with a title for a chart or table. */
export const Panel: React.FC<{ title: string; subtitle?: string; right?: React.ReactNode; className?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  right,
  className = '',
  children
}) => (
  <section className={`bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 ${className}`}>
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="text-sm font-black text-slate-900">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
    {children}
  </section>
);

export const Legend: React.FC<{ items: Array<{ label: string; color: string; value?: number }> }> = ({ items }) => (
  <div className="flex flex-wrap gap-x-4 gap-y-1">
    {items.map((i) => (
      <span key={i.label} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: i.color }} />
        {i.label}
        {i.value !== undefined && <strong className="text-slate-900 tabular-nums">{fmt(i.value)}</strong>}
      </span>
    ))}
  </div>
);

const shortDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

/** Grouped bars per day, with a hover read-out. */
export function DailyBars<T extends { date: string }>({
  data,
  series,
  height = 220
}: {
  data: T[];
  series: Array<{ key: keyof T & string; label: string; color: string }>;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)));
  const nice = niceMax(max);
  const W = 720;
  const H = height;
  const pad = { l: 34, r: 8, t: 10, b: 26 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const slot = innerW / Math.max(1, data.length);
  const barW = Math.max(2, Math.min(18, (slot * 0.78) / series.length));
  const labelEvery = Math.ceil(data.length / 10);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(nice * f));

  const h = hover !== null ? data[hover] : null;
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => {
          const y = pad.t + innerH - (t / nice) * innerH;
          return (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke={CHART.grid} strokeDasharray={t ? '3 3' : undefined} />
              <text x={pad.l - 6} y={y + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
                {fmt(t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const x0 = pad.l + i * slot + (slot - barW * series.length) / 2;
          return (
            <g key={d.date} onMouseEnter={() => setHover(i)}>
              <rect x={pad.l + i * slot} y={pad.t} width={slot} height={innerH} fill={hover === i ? '#f1f5f9' : 'transparent'} />
              {series.map((s, si) => {
                const v = Number(d[s.key]) || 0;
                const bh = (v / nice) * innerH;
                return <rect key={s.key} x={x0 + si * barW} y={pad.t + innerH - bh} width={barW - 1} height={bh} rx={2} fill={s.color} />;
              })}
              {i % labelEvery === 0 && (
                <text x={pad.l + i * slot + slot / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">
                  {shortDate(d.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {h && (
        <div className="absolute top-1 right-2 bg-slate-900 text-white rounded-xl px-3 py-2 text-[11px] shadow-lg pointer-events-none">
          <div className="font-bold mb-1">{new Date(`${h.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</div>
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-sm" style={{ background: s.color }} />
              <span className="text-slate-300">{s.label}</span>
              <strong className="ml-auto tabular-nums">{fmt(Number(h[s.key]) || 0)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A line for one series per day (e.g. visits). */
export function DailyLine<T extends { date: string }>({ data, valueKey, color = CHART.cyan, height = 160 }: { data: T[]; valueKey: keyof T & string; color?: string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = height;
  const pad = { l: 34, r: 8, t: 10, b: 24 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const max = niceMax(Math.max(1, ...data.map((d) => Number(d[valueKey]) || 0)));
  const x = (i: number) => pad.l + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;
  const pts = data.map((d, i) => `${x(i)},${y(Number(d[valueKey]) || 0)}`).join(' ');
  const labelEvery = Math.ceil(data.length / 10);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" onMouseLeave={() => setHover(null)}>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={W - pad.r} y1={y(max * f)} y2={y(max * f)} stroke={CHART.grid} strokeDasharray={f ? '3 3' : undefined} />
          <text x={pad.l - 6} y={y(max * f) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
            {fmt(Math.round(max * f))}
          </text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(0)} ${pts} ${x(data.length - 1)},${y(0)}`} fill={color} opacity={0.12} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.date} onMouseEnter={() => setHover(i)}>
          <rect x={x(i) - innerW / data.length / 2} y={pad.t} width={innerW / data.length} height={innerH} fill="transparent" />
          {hover === i && (
            <>
              <line x1={x(i)} x2={x(i)} y1={pad.t} y2={pad.t + innerH} stroke="#cbd5e1" />
              <circle cx={x(i)} cy={y(Number(d[valueKey]) || 0)} r={4} fill={color} />
              <text x={Math.min(Math.max(x(i), 60), W - 60)} y={pad.t + 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                {shortDate(d.date)}: {fmt(Number(d[valueKey]) || 0)}
              </text>
            </>
          )}
          {i % labelEvery === 0 && (
            <text x={x(i)} y={H - 7} textAnchor="middle" fontSize="10" fill="#64748b">
              {shortDate(d.date)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/** Ranked horizontal bars; click a row to filter by it. */
export const HBars: React.FC<{
  rows: Array<{ name: string; jobs: number; vacancies?: number }>;
  color?: string;
  metric?: 'jobs' | 'vacancies';
  onSelect?: (name: string) => void;
  selected?: string;
  empty?: string;
}> = ({ rows, color = CHART.blue, metric = 'jobs', onSelect, selected, empty = 'No data yet' }) => {
  const max = Math.max(1, ...rows.map((r) => Number(r[metric]) || 0));
  if (!rows.length) return <p className="text-xs text-slate-400 py-6 text-center">{empty}</p>;
  return (
    <ul className="space-y-2">
      {rows.map((r) => {
        const v = Number(r[metric]) || 0;
        const active = selected === r.name;
        return (
          <li key={r.name}>
            <button
              type="button"
              disabled={!onSelect}
              onClick={() => onSelect?.(r.name)}
              className={`w-full text-left group ${onSelect ? 'cursor-pointer' : 'cursor-default'}`}
              title={onSelect ? `Filter by ${r.name}` : undefined}
            >
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className={`font-semibold truncate pr-2 ${active ? 'text-blue-700' : 'text-slate-700 group-hover:text-slate-900'}`}>{r.name}</span>
                <span className="tabular-nums text-slate-500 shrink-0">
                  <strong className="text-slate-900">{fmt(v)}</strong>
                  {metric === 'jobs' && r.vacancies !== undefined && <span className="ml-1.5">· {fmt(r.vacancies)} posts</span>}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${(v / max) * 100}%`, background: active ? CHART.violet : color }} />
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

/** Ring chart with the total in the middle. */
export const Donut: React.FC<{ segments: Array<{ label: string; value: number; color: string }>; center?: string; size?: number }> = ({
  segments,
  center,
  size = 160
}) => {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = 60;
  const c = 2 * Math.PI * r;
  const arcs = useMemo(() => {
    let acc = 0;
    return segments.map((s) => {
      const len = total ? (s.value / total) * c : 0;
      const arc = { ...s, len, offset: acc };
      acc += len;
      return arc;
    });
  }, [segments, total, c]);
  return (
    <div className="flex items-center gap-5 flex-wrap">
      <svg viewBox="0 0 160 160" width={size} height={size} role="img">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#f1f5f9" strokeWidth="20" />
        {arcs.map((a) =>
          a.len > 0 ? (
            <circle
              key={a.label}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={a.color}
              strokeWidth="20"
              strokeDasharray={`${a.len} ${c - a.len}`}
              strokeDashoffset={-a.offset}
              transform="rotate(-90 80 80)"
            >
              <title>{`${a.label}: ${fmt(a.value)}`}</title>
            </circle>
          ) : null
        )}
        <text x="80" y="78" textAnchor="middle" fontSize="24" fontWeight="900" fill="#0f172a">
          {fmt(total)}
        </text>
        <text x="80" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
          {center || 'TOTAL'}
        </text>
      </svg>
      <ul className="space-y-1.5 text-xs min-w-[140px]">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="text-slate-600 font-semibold">{s.label}</span>
            <strong className="ml-auto tabular-nums text-slate-900">{fmt(s.value)}</strong>
            <span className="w-9 text-right text-[10px] text-slate-400 tabular-nums">{total ? Math.round((s.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

function niceMax(v: number): number {
  if (v <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * p;
}
