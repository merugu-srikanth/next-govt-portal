import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Info, X, XCircle } from 'lucide-react';

/**
 * In-app replacements for the browser's alert / confirm / prompt boxes.
 *   if (!(await confirmDialog({ title: 'Delete?', tone: 'danger' }))) return;
 *   const text = await promptDialog({ title: 'Type DELETE', match: 'DELETE' });
 *   notify.success('Saved');
 */

type Tone = 'default' | 'danger' | 'warning' | 'success';

export interface ConfirmOptions {
  title: string;
  message?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  tone?: Tone;
}

export interface PromptOptions extends ConfirmOptions {
  placeholder?: string;
  defaultValue?: string;
  /** When set, the confirm button stays disabled until this exact text is typed. */
  match?: string;
  inputType?: 'text' | 'url';
}

interface DialogEntry {
  id: number;
  kind: 'confirm' | 'prompt' | 'alert';
  opts: PromptOptions;
  resolve: (value: unknown) => void;
}

interface ToastEntry {
  id: number;
  tone: 'success' | 'error' | 'info';
  text: string;
}

let seq = 0;
let dialogs: DialogEntry[] = [];
let toasts: ToastEntry[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function open<T>(kind: DialogEntry['kind'], opts: PromptOptions): Promise<T> {
  return new Promise<T>((resolve) => {
    dialogs = [...dialogs, { id: ++seq, kind, opts, resolve: resolve as (v: unknown) => void }];
    emit();
  });
}

export const confirmDialog = (opts: ConfirmOptions | string) =>
  open<boolean>('confirm', typeof opts === 'string' ? { title: opts } : opts);

export const promptDialog = (opts: PromptOptions) => open<string | null>('prompt', opts);

export const alertDialog = (opts: ConfirmOptions | string) =>
  open<void>('alert', typeof opts === 'string' ? { title: opts } : opts);

function pushToast(tone: ToastEntry['tone'], text: string) {
  const id = ++seq;
  toasts = [...toasts, { id, tone, text }].slice(-4);
  emit();
  window.setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, tone === 'error' ? 6000 : 3500);
}

export const notify = {
  success: (text: string) => pushToast('success', text),
  error: (text: string) => pushToast('error', text),
  info: (text: string) => pushToast('info', text)
};

const TONE: Record<Tone, { icon: React.ElementType; badge: string; button: string }> = {
  default: { icon: HelpCircle, badge: 'bg-blue-100 text-blue-600', button: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20' },
  danger: { icon: AlertTriangle, badge: 'bg-rose-100 text-rose-600', button: 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20' },
  warning: { icon: AlertTriangle, badge: 'bg-amber-100 text-amber-600', button: 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' },
  success: { icon: CheckCircle2, badge: 'bg-emerald-100 text-emerald-600', button: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20' }
};

const DialogBox: React.FC<{ entry: DialogEntry }> = ({ entry }) => {
  const { kind, opts } = entry;
  const [value, setValue] = useState(opts.defaultValue || '');
  const inputRef = useRef<HTMLInputElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const tone = TONE[opts.tone || (kind === 'alert' ? 'default' : 'default')];
  const Icon = kind === 'alert' ? Info : tone.icon;
  const blocked = kind === 'prompt' && (opts.match ? value.trim() !== opts.match : !value.trim());

  const close = (result: unknown) => {
    dialogs = dialogs.filter((d) => d.id !== entry.id);
    emit();
    entry.resolve(result);
  };
  const cancel = () => close(kind === 'confirm' ? false : kind === 'prompt' ? null : undefined);
  const ok = () => {
    if (blocked) return;
    close(kind === 'confirm' ? true : kind === 'prompt' ? value.trim() : undefined);
  };

  useEffect(() => {
    (kind === 'prompt' ? inputRef.current : okRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" onMouseDown={(e) => e.target === e.currentTarget && cancel()}>
      <div role="dialog" aria-modal="true" className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 shrink-0 rounded-2xl flex items-center justify-center ${tone.badge}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 space-y-1 pt-0.5">
            <h3 className="font-extrabold text-slate-900 text-sm">{opts.title}</h3>
            {opts.message && <div className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{opts.message}</div>}
          </div>
          <button type="button" onClick={cancel} aria-label="Close" className="p-1 -m-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {kind === 'prompt' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ok();
            }}
          >
            <input
              ref={inputRef}
              type={opts.inputType || 'text'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={opts.placeholder || (opts.match ? `Type ${opts.match}` : '')}
              className="w-full min-h-10 rounded-xl border border-slate-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </form>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          {kind !== 'alert' && (
            <button type="button" onClick={cancel} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">
              {opts.cancelText || 'Cancel'}
            </button>
          )}
          <button
            ref={okRef}
            type="button"
            disabled={blocked}
            onClick={ok}
            className={`px-4 py-2 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${tone.button}`}
          >
            {opts.confirmText || (kind === 'alert' ? 'OK' : 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};

const TOAST_STYLE = {
  success: { icon: CheckCircle2, cls: 'border-emerald-200 text-emerald-800', iconCls: 'text-emerald-600' },
  error: { icon: XCircle, cls: 'border-rose-200 text-rose-800', iconCls: 'text-rose-600' },
  info: { icon: Info, cls: 'border-blue-200 text-slate-800', iconCls: 'text-blue-600' }
};

/** Mount once near the app root. */
export const DialogHost: React.FC = () => {
  const state = useSyncExternalStore(subscribe, () => `${dialogs.map((d) => d.id).join(',')}|${toasts.map((t) => t.id).join(',')}`);
  void state;
  const top = dialogs[0];
  return (
    <>
      {top && <DialogBox key={top.id} entry={top} />}
      <div className="fixed top-4 right-4 z-[110] flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))] pointer-events-none" aria-live="polite">
        {toasts.map((t) => {
          const s = TOAST_STYLE[t.tone];
          const Icon = s.icon;
          return (
            <div key={t.id} className={`pointer-events-auto bg-white border rounded-2xl shadow-lg px-4 py-3 flex items-start gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-2 duration-150 ${s.cls}`}>
              <Icon className={`w-4 h-4 shrink-0 mt-px ${s.iconCls}`} />
              <span className="flex-1 leading-relaxed">{t.text}</span>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => {
                  toasts = toasts.filter((x) => x.id !== t.id);
                  emit();
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
};
