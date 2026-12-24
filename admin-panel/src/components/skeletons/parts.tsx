import React from 'react';
import { Bone, Loading, times } from './Bone';

const card = 'bg-white border border-slate-200 rounded-2xl';

/** Rows inside a real table, under its real heading. */
export const TableRowsSkeleton: React.FC<{ rows?: number; cols: number; checkbox?: boolean }> = ({ rows = 8, cols, checkbox }) => (
  <>
    {times(rows, (r) => (
      <tr key={r} aria-hidden>
        {times(cols, (c) => (
          <td key={c} className="py-3.5 px-4 align-top">
            {checkbox && c === 0 ? (
              <Bone className="h-3.5 w-3.5" />
            ) : c === (checkbox ? 1 : 0) ? (
              <div className="space-y-1.5">
                <Bone className="h-3.5 w-52 max-w-full" />
                <Bone className="h-2.5 w-32 max-w-full" />
              </div>
            ) : c === cols - 1 ? (
              <Bone className="ml-auto h-6 w-24" />
            ) : (
              <Bone className="h-3.5 w-20" />
            )}
          </td>
        ))}
      </tr>
    ))}
  </>
);

/** Title, small line and buttons: job cards, messages and reviews. */
export const CardListSkeleton: React.FC<{ rows?: number; actions?: boolean }> = ({ rows = 5, actions = true }) => (
  <Loading className="space-y-2">
    {times(rows, (i) => (
      <div key={i} className={`${card} p-4 flex flex-wrap items-start gap-3`}>
        <div className="flex-1 min-w-[220px] space-y-2">
          <Bone className="h-4 w-3/5" />
          <Bone className="h-3 w-2/5" />
          <Bone className="h-3 w-4/5" />
        </div>
        {actions && (
          <div className="flex gap-2">
            <Bone className="h-8 w-20 rounded-xl" />
            <Bone className="h-8 w-20 rounded-xl" />
          </div>
        )}
      </div>
    ))}
  </Loading>
);

/** Two columns of cards: website pages and team members. */
export const CardGridSkeleton: React.FC<{ cards?: number }> = ({ cards = 6 }) => (
  <>
    {times(cards, (i) => (
      <div key={i} aria-hidden className={`${card} p-5 space-y-3`}>
        <div className="flex justify-between gap-4">
          <Bone className="h-4 w-1/2" />
          <Bone className="h-4 w-16 rounded-full" />
        </div>
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-2/3" />
        <Bone className="h-7 w-28" />
      </div>
    ))}
  </>
);

const Kpis: React.FC<{ n: number }> = ({ n }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {times(n, (i) => (
      <div key={i} className={`${card} p-4 space-y-3`}>
        <Bone className="h-3 w-1/2" />
        <Bone className="h-7 w-16" />
        <Bone className="h-2.5 w-3/4" />
      </div>
    ))}
  </div>
);

const Heading: React.FC = () => (
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div className="space-y-2">
      <Bone className="h-5 w-56" />
      <Bone className="h-3 w-80 max-w-full" />
    </div>
    <Bone className="h-9 w-32 rounded-xl" />
  </div>
);

const Filters: React.FC = () => (
  <div className={`${card} p-4 flex flex-wrap gap-3`}>
    <Bone className="h-9 flex-1 min-w-[200px] rounded-xl" />
    {times(4, (i) => (
      <Bone key={i} className="h-9 w-28 rounded-xl" />
    ))}
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <Loading className="space-y-6">
    <div className="rounded-3xl bg-[#0b2545] h-32" />
    <Kpis n={8} />
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={`${card} p-5 space-y-4 lg:col-span-2`}>
        <Bone className="h-4 w-44" />
        {times(6, (i) => (
          <div key={i} className="flex justify-between gap-6">
            <Bone className="h-3.5 w-3/5" />
            <Bone className="h-3.5 w-16" />
          </div>
        ))}
      </div>
      <div className={`${card} p-5 space-y-4`}>
        <Bone className="h-4 w-32" />
        {times(5, (i) => (
          <Bone key={i} className="h-10 w-full rounded-xl" />
        ))}
      </div>
    </div>
  </Loading>
);

export const QueueSkeleton: React.FC = () => (
  <Loading className="space-y-6">
    <div className="rounded-3xl bg-[#0b2545] h-32" />
    <CardListSkeleton rows={5} />
  </Loading>
);

export const ReportSkeleton: React.FC = () => (
  <Loading className="space-y-5">
    <Heading />
    <Kpis n={8} />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {times(4, (i) => (
        <div key={i} className={`${card} p-5 space-y-4`}>
          <Bone className="h-4 w-40" />
          <div className="flex items-end gap-2 h-40">
            {[45, 70, 35, 90, 60, 80, 50, 65, 40, 75].map((h, b) => (
              <Bone key={b} className="flex-1" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </Loading>
);

export const FormSkeleton: React.FC = () => (
  <Loading className="space-y-4">
    <Heading />
    <div className="flex flex-wrap gap-2">
      {times(6, (i) => (
        <Bone key={i} className="h-8 w-24 rounded-xl" />
      ))}
    </div>
    <div className={`${card} p-5 grid grid-cols-1 md:grid-cols-2 gap-5`}>
      {times(10, (i) => (
        <div key={i} className="space-y-2">
          <Bone className="h-3 w-28" />
          <Bone className="h-10 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </Loading>
);

export const TablePageSkeleton: React.FC<{ kpis?: boolean; bare?: boolean }> = ({ kpis, bare }) => (
  <Loading className="space-y-5">
    {!bare && <Heading />}
    {kpis && <Kpis n={8} />}
    {!bare && <Filters />}
    <div className={`${card} overflow-hidden`}>
      <div className="bg-slate-50 px-4 py-3.5 border-b border-slate-100">
        <Bone className="h-3 w-1/2" />
      </div>
      <table className="w-full">
        <tbody className="divide-y divide-slate-100">
          <TableRowsSkeleton cols={5} />
        </tbody>
      </table>
    </div>
  </Loading>
);

export const ListPageSkeleton: React.FC = () => (
  <Loading className="space-y-5">
    <Heading />
    <CardListSkeleton />
  </Loading>
);
