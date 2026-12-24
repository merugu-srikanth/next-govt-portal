import React from 'react';

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

export default function InfoTable<T>({ columns, data }: { columns: Column<T>[]; data: T[] }) {
  return (
    <div className="ga-table overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            {columns.map((col) => (
              <th key={col.header} scope="col" className={`px-4 py-3 ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">
          {data.map((item, row) => (
            <tr key={row} className="even:bg-slate-50/60">
              {columns.map((col) => (
                <td key={col.header} data-label={col.header} className={`px-4 py-3 align-top ${col.className || ''}`}>
                  {col.accessor(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
