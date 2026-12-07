import React, { useState } from 'react';
import { FileSpreadsheet, Loader2 } from 'lucide-react';

/** "Download Excel" button: runs the export and shows progress or the error next to it. */
export const ExcelButton: React.FC<{ onExport: () => Promise<void>; label?: string; title?: string }> = ({
  onExport,
  label = 'Download Excel',
  title = 'All records with every field, one tab per table'
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        title={title}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError('');
          try {
            await onExport();
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Download failed');
          } finally {
            setBusy(false);
          }
        }}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 disabled:opacity-60 cursor-pointer"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5" />}
        {busy ? 'Preparing…' : label}
      </button>
      {error && <span className="text-[11px] text-rose-700">{error}</span>}
    </span>
  );
};
