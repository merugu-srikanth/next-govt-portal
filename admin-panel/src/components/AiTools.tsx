import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, Copy, ExternalLink, History, Lightbulb, Loader2, RotateCcw, ScanSearch, Sparkles, Wand2, X } from 'lucide-react';
import { aiService, AiAction, AiAssistResult, AiKind, AiRevision, AiStatus } from '../services/ai.service';
import { CLEVER_LIMITS, cleverEmbedUrl, missingFacts, prepareForWidget, wordCount } from './cleverWidget';

/** AI settings are loaded once per page. */
let statusPromise: Promise<AiStatus | null> | null = null;
const loadStatus = () => (statusPromise ??= aiService.status().then((r) => r.data).catch(() => null));

/** The job being edited, so AI history is kept per job. Unsaved jobs get a temporary id. */
export const AiJobContext = createContext<string>('new');

export interface AiFieldProps {
  /** Job field name, e.g. "overview" or "seo.metaTitle". */
  field: string;
  value: string;
  kind?: AiKind;
  onApply: (value: string) => void;
}

const ACTION_LABEL: Record<string, string> = { humanize: 'Humanize', improve: 'Improve', explain: 'Explain', restore: 'Restore' };

const plain = (s: string) => s.replace(/<[^>]*>|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- comparison helpers ---------- */

type Part = { text: string; type: 'same' | 'add' | 'del' };

/** Word level difference (longest common subsequence). Large texts are compared as one block. */
function diffWords(a: string, b: string): Part[] {
  const x = a.split(/(\s+)/).filter(Boolean);
  const y = b.split(/(\s+)/).filter(Boolean);
  if (x.length * y.length > 4_000_000) return [{ text: a, type: 'del' }, { text: b, type: 'add' }];
  const dp: number[][] = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: Part[] = [];
  const push = (text: string, type: Part['type']) => {
    const last = out[out.length - 1];
    if (last && last.type === type) last.text += text;
    else out.push({ text, type });
  };
  let i = 0;
  let j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { push(x[i], 'same'); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) push(x[i++], 'del');
    else push(y[j++], 'add');
  }
  while (i < x.length) push(x[i++], 'del');
  while (j < y.length) push(y[j++], 'add');
  return out;
}

const Diff: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <p className="text-xs leading-relaxed whitespace-pre-wrap">
    {diffWords(a, b).map((p, i) =>
      p.type === 'same' ? <span key={i}>{p.text}</span>
        : p.type === 'add' ? <ins key={i} className="bg-emerald-100 text-emerald-900 no-underline rounded-sm">{p.text}</ins>
        : <del key={i} className="bg-rose-100 text-rose-800 rounded-sm">{p.text}</del>
    )}
  </p>
);

/** Top level blocks (paragraphs, headings, lists, tables) of editor HTML. */
function blocksOf(html: string): string[] {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return [];
  return Array.from(root.childNodes)
    .map((n) => (n.nodeType === 1 ? (n as Element).outerHTML : (n.textContent || '').trim() ? `<p>${n.textContent}</p>` : ''))
    .filter(Boolean);
}

const Preview: React.FC<{ value: string; kind: AiKind }> = ({ value, kind }) =>
  kind === 'html' ? (
    <div className="prose-sm text-xs leading-relaxed [&_h2]:font-bold [&_h2]:text-sm [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-blue-700 [&_a]:underline [&_p]:mb-2" dangerouslySetInnerHTML={{ __html: value }} />
  ) : (
    <p className="text-xs leading-relaxed whitespace-pre-wrap">{value}</p>
  );

async function copyContent(value: string, kind: AiKind, formatted = true) {
  if (kind === 'html' && formatted && 'ClipboardItem' in window) {
    await navigator.clipboard.write([
      new ClipboardItem({ 'text/html': new Blob([value], { type: 'text/html' }), 'text/plain': new Blob([plain(value)], { type: 'text/plain' }) })
    ]);
    return;
  }
  await navigator.clipboard.writeText(kind === 'html' ? plain(value) : value);
}

/* ---------- modal ---------- */

const Modal: React.FC<{ title: string; subtitle: string; status: string; onClose: () => void; footer?: React.ReactNode; children: React.ReactNode }> = ({
  title, subtitle, status, onClose, footer, children
}) => {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-3 p-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">{title}</h2>
            <p className="text-[11px] text-slate-500">{subtitle} • <span className="font-semibold">{status}</span></p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 overflow-y-auto space-y-3 flex-1">{children}</div>
        {footer && <div className="p-3 border-t border-slate-100 flex flex-wrap gap-2 justify-end">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

const btn = 'px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer disabled:opacity-40 inline-flex items-center gap-1';
const btnPlain = `${btn} bg-white border-slate-200 text-slate-700 hover:bg-slate-50`;
const btnGreen = `${btn} bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700`;
const btnRed = `${btn} bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100`;

/* ---------- toolbar ---------- */

export const AiTools: React.FC<AiFieldProps & { label: string }> = ({ field, value, kind = 'text', onApply, label }) => {
  const jobId = useContext(AiJobContext);
  const [mode, setMode] = useState<null | AiAction | 'history' | 'clever' | 'detect'>(null);
  const [st, setSt] = useState<AiStatus | null>(null);
  const [widget, setWidget] = useState<{ text: string; rebuild: (out: string) => string } | null>(null);
  const [pasted, setPasted] = useState('');

  useEffect(() => {
    let live = true;
    loadStatus().then((s) => live && setSt(s));
    return () => {
      live = false;
    };
  }, []);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AiAssistResult | null>(null);
  const [error, setError] = useState<{ text: string; unavailable: boolean } | null>(null);
  const [copied, setCopied] = useState('');
  const [view, setView] = useState<'side' | 'compare' | 'paragraphs'>('side');
  const [picked, setPicked] = useState<boolean[]>([]);
  const [history, setHistory] = useState<AiRevision[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const empty = !plain(value);

  const flash = (what: string) => {
    setCopied(what);
    window.setTimeout(() => setCopied(''), 1500);
  };

  const run = async (action: AiAction) => {
    if (busy || empty) return;
    setMode(action);
    setBusy(true);
    setResult(null);
    setError(null);
    setView('side');
    try {
      const res = await aiService.assist({ action, kind, field, content: value, jobId });
      setResult(res.data);
      setPicked(res.data.revised ? blocksOf(res.data.revised).map(() => true) : []);
    } catch (e) {
      const err = e as Error & { code?: string };
      setError({ text: err.message, unavailable: err.code === 'AI_UNAVAILABLE' });
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    if (!busy) {
      setMode(null);
      setResult(null);
      setError(null);
      setOpen(null);
      setWidget(null);
      setPasted('');
    }
  };

  const decide = async (status: 'applied' | 'rejected', applied?: string) => {
    if (!result) return;
    if (status === 'applied' && applied !== undefined) onApply(applied);
    if (result.revisionId) await aiService.setStatus(result.revisionId, status).catch(() => undefined);
    close();
  };

/** Opens a Clever widget inside the editor with this field already copied to the clipboard. */
  const openWidget = async (which: 'clever' | 'detect') => {
    if (empty) return;
    const prepared = prepareForWidget(value, kind);
    setWidget(prepared);
    setPasted('');
    setError(null);
    setResult(null);
    setMode(which);
    try {
      await navigator.clipboard.writeText(prepared.text);
      flash('widget');
    } catch {
      /* the admin can use the Copy button */
    }
  };

  const reviewWidgetResult = async () => {
    if (!widget || !pasted.trim()) return;
    setError(null);
    let revised: string;
    try {
      revised = widget.rebuild(pasted);
    } catch (e) {
      setError({ text: (e as Error).message, unavailable: false });
      return;
    }
    setBusy(true);
    try {
      const saved = (await aiService.record({ jobId, field, kind, original: value, revised })).data;
      const missing = missingFacts(saved.original, saved.revised);
      setResult({
        engine: 'Clever AI Humanizer',
        original: saved.original,
        revised: saved.revised,
        revisionId: saved.id,
        warnings: missing.length ? [`Check these facts, they are missing or changed in the result: ${missing.slice(0, 12).join(', ')}`] : []
      });
      setPicked(blocksOf(saved.revised).map(() => true));
      setView('side');
      setMode('humanize');
    } catch (e) {
      setError({ text: (e as Error).message, unavailable: false });
    } finally {
      setBusy(false);
    }
  };

  const loadHistory = async () => {
    setMode('history');
    setHistory(null);
    setError(null);
    try {
      setHistory((await aiService.revisions(jobId, field)).data);
    } catch (e) {
      setError({ text: (e as Error).message, unavailable: false });
      setHistory([]);
    }
  };

  const restore = async (rev: AiRevision, version: 'original' | 'revised') => {
    onApply(rev[version]);
    await aiService.restore(rev.id, version, value).catch(() => undefined);
    close();
  };

  const copy = async (text: string, what: string, formatted = true) => {
    try {
      await copyContent(text, kind, formatted);
      flash(what);
    } catch {
      setError({ text: 'Copy failed. Allow clipboard access for this site.', unavailable: false });
    }
  };

  // Paragraph review for rich text: possible when the AI kept the same number of blocks.
  const originalBlocks = useMemo(() => (kind === 'html' && result ? blocksOf(result.original) : []), [kind, result]);
  const revisedBlocks = useMemo(() => (kind === 'html' && result?.revised ? blocksOf(result.revised) : []), [kind, result]);
  const paragraphsOk = kind === 'html' && originalBlocks.length > 0 && originalBlocks.length === revisedBlocks.length;
  const selectedHtml = () => originalBlocks.map((o, i) => (picked[i] ? revisedBlocks[i] : o)).join('');

  const tool = (title: string, Icon: React.ElementType, onClick: () => void, opts: { green?: boolean; disabled?: boolean } = {}) => (
    <button
      type="button"
      title={title}
      aria-label={`${title}: ${label}`}
      disabled={opts.disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`p-1 rounded-md cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${opts.green ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`}
    >
      <Icon className="w-3.5 h-3.5" />
    </button>
  );

  const status = busy ? 'Processing' : error ? (error.unavailable ? 'API unavailable' : 'Failed') : result ? 'Completed' : 'Ready';

  return (
    <>
      <span className="inline-flex items-center gap-0.5 shrink-0" role="toolbar" aria-label={`AI tools for ${label}`}>
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 mx-1" aria-label="AI is working" /> : tool(st?.cleverHumanizerWidget ? 'Humanize with Clever' : 'Humanize', Sparkles, () => (st?.cleverHumanizerWidget ? openWidget('clever') : run('humanize')), { green: true, disabled: empty })}
        {st?.cleverDetectorWidget && tool('AI detector (Clever)', ScanSearch, () => openWidget('detect'), { disabled: empty || busy })}
        {tool('Improve writing', Wand2, () => run('improve'), { disabled: empty || busy })}
        {tool('Explain', Lightbulb, () => run('explain'), { disabled: empty || busy })}
        {copied === 'field' ? <Check className="w-3.5 h-3.5 text-emerald-600 mx-1" aria-label="Copied" /> : tool('Copy', Copy, () => copy(value, 'field'), { disabled: empty })}
        {tool('History', History, loadHistory)}
      </span>

      {mode && mode !== 'history' && mode !== 'clever' && mode !== 'detect' && (
        <Modal
          title={`${ACTION_LABEL[mode]} — ${label}`}
          subtitle={result ? `Engine: ${result.engine}` : 'AI assistant'}
          status={status}
          onClose={close}
          footer={
            mode === 'explain' ? (
              <button type="button" className={btnPlain} onClick={close}>Close</button>
            ) : (
              <>
                {result?.revised !== undefined && (
                  <>
                    <button type="button" className={btnPlain} onClick={() => copy(result.revised!, 'revised')}>
                      {copied === 'revised' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy revised
                    </button>
                    <button type="button" className={btnRed} onClick={() => decide('rejected')}>Reject</button>
                  </>
                )}
                <button type="button" className={btnPlain} disabled={busy} onClick={() => (result?.engine === 'Clever AI Humanizer' && result.revisionId ? (aiService.setStatus(result.revisionId, 'rejected').catch(() => undefined), openWidget('clever')) : run(mode))}><RotateCcw className="w-3.5 h-3.5" /> Try again</button>
                {result?.revised !== undefined &&
                  (view === 'paragraphs' && paragraphsOk ? (
                    <button type="button" className={btnGreen} disabled={!picked.some(Boolean)} onClick={() => decide('applied', selectedHtml())}>Apply selected changes</button>
                  ) : (
                    <button type="button" className={btnGreen} onClick={() => decide('applied', result.revised!)}>Apply changes</button>
                  ))}
              </>
            )
          }
        >
          {busy && (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-10 justify-center">
              <Loader2 className="w-4 h-4 animate-spin" /> The AI is working on this field. The field is not changed until you apply.
            </div>
          )}
          {error && (
            <div className={`p-3 rounded-xl text-xs border ${error.unavailable ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
              <strong>{error.unavailable ? 'AI is not connected yet. ' : 'Something went wrong. '}</strong>{error.text}
            </div>
          )}
          {result?.warnings.map((w) => (
            <div key={w} className="p-3 rounded-xl text-xs border bg-amber-50 border-amber-200 text-amber-900 flex gap-2"><AlertTriangle className="w-4 h-4 shrink-0" />{w}</div>
          ))}

          {result?.explanation && (
            <div className="space-y-3 text-xs text-slate-700">
              {result.explanation.summary && <section><h3 className="font-bold text-slate-900 mb-1">Summary</h3><p>{result.explanation.summary}</p></section>}
              {result.explanation.meaning && <section><h3 className="font-bold text-slate-900 mb-1">What it means for candidates</h3><p>{result.explanation.meaning}</p></section>}
              {(
                [
                  ['Important points', result.explanation.points, 'text-slate-700'],
                  ['Unclear statements', result.explanation.unclear, 'text-amber-800'],
                  ['Possible inconsistencies', result.explanation.inconsistencies, 'text-rose-700']
                ] as const
              ).map(([title, items, color]) =>
                items.length ? (
                  <section key={title}>
                    <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
                    <ul className={`list-disc pl-5 space-y-0.5 ${color}`}>{items.map((x) => <li key={x}>{x}</li>)}</ul>
                  </section>
                ) : null
              )}
              <p className="text-[11px] text-slate-400">Explain never changes the field.</p>
            </div>
          )}

          {result?.revised !== undefined && (
            <>
              <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit text-[11px] font-bold">
                {(['side', 'compare', ...(kind === 'html' ? ['paragraphs'] : [])] as const).map((v) => (
                  <button key={v} type="button" onClick={() => setView(v as typeof view)} className={`px-2.5 py-1 rounded-lg cursor-pointer ${view === v ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>
                    {v === 'side' ? 'Original / Revised' : v === 'compare' ? 'Show changes' : 'Paragraph review'}
                  </button>
                ))}
              </div>
              {view === 'side' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50"><p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Original</p><Preview value={result.original} kind={kind} /></div>
                  <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40"><p className="text-[10px] font-bold uppercase text-emerald-700 mb-1">Revised</p><Preview value={result.revised} kind={kind} /></div>
                </div>
              )}
              {view === 'compare' && (
                <div className="p-3 rounded-xl border border-slate-200">
                  <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Changes: <span className="text-rose-700">removed</span> / <span className="text-emerald-700">added</span></p>
                  <Diff a={kind === 'html' ? plain(result.original) : result.original} b={kind === 'html' ? plain(result.revised) : result.revised} />
                </div>
              )}
              {view === 'paragraphs' && !paragraphsOk && (
                <p className="text-xs text-amber-800 p-3 rounded-xl bg-amber-50 border border-amber-200">The AI changed the number of paragraphs ({originalBlocks.length} → {revisedBlocks.length}), so they cannot be matched one by one. Use Apply changes or Try again.</p>
              )}
              {view === 'paragraphs' && paragraphsOk && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <button type="button" className={btnPlain} onClick={() => setPicked(originalBlocks.map(() => true))}>Approve all</button>
                    <button type="button" className={btnPlain} onClick={() => setPicked(originalBlocks.map(() => false))}>Reject all</button>
                    <span className="self-center text-[11px] text-slate-500">{picked.filter(Boolean).length} of {originalBlocks.length} paragraphs will change</span>
                  </div>
                  {originalBlocks.map((o, i) => (
                    <div key={i} className={`grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 p-2 rounded-xl border ${picked[i] ? 'border-emerald-300' : 'border-slate-200'}`}>
                      <div className="p-2 bg-slate-50 rounded-lg"><Preview value={o} kind="html" /></div>
                      <div className="p-2 bg-emerald-50/50 rounded-lg"><Preview value={revisedBlocks[i]} kind="html" /></div>
                      <div className="flex md:flex-col gap-1">
                        <button type="button" aria-pressed={picked[i]} className={picked[i] ? btnGreen : btnPlain} onClick={() => setPicked(picked.map((p, x) => (x === i ? true : p)))}>Accept</button>
                        <button type="button" aria-pressed={!picked[i]} className={!picked[i] ? btnRed : btnPlain} onClick={() => setPicked(picked.map((p, x) => (x === i ? false : p)))}>Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-slate-400">Only this field changes when you apply. Save draft or publish as usual afterwards.</p>
            </>
          )}
        </Modal>
      )}

      {(mode === 'clever' || mode === 'detect') && widget && (
        <Modal
          title={`${mode === 'clever' ? 'Humanize with Clever' : 'AI detector'} — ${label}`}
          subtitle="Clever AI Humanizer widget"
          status={busy ? 'Processing' : 'Ready'}
          onClose={close}
          footer={
            mode === 'clever' ? (
              <>
                <button type="button" className={btnPlain} onClick={close}>Cancel</button>
                <button type="button" className={btnGreen} disabled={!pasted.trim() || busy} onClick={reviewWidgetResult}>Review result</button>
              </>
            ) : (
              <button type="button" className={btnPlain} onClick={close}>Close</button>
            )
          }
        >
          {(() => {
            const words = wordCount(widget.text);
            const { min: CLEVER_MIN_WORDS, max: CLEVER_MAX_WORDS } = CLEVER_LIMITS[mode];
            const widgetId = mode === 'clever' ? st?.cleverHumanizerWidget : st?.cleverDetectorWidget;
            return (
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-4">
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <strong>1.</strong> {copied === 'widget' ? 'Copied this field.' : 'Copy this field.'} Click the Clever box on the right and press <kbd className="px-1 rounded bg-white border">Ctrl</kbd>+<kbd className="px-1 rounded bg-white border">V</kbd>.
                    <br /><strong>2.</strong> Click {mode === 'clever' ? 'Humanize' : 'Detect'} in Clever{mode === 'clever' ? ', then copy its result.' : ' to see how AI-like the text reads.'}
                    {mode === 'clever' && <><br /><strong>3.</strong> Paste the result below and click Review result.</>}
                  </div>
                  {(words < CLEVER_MIN_WORDS || words > CLEVER_MAX_WORDS) && (
                    <p className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                      Clever accepts {CLEVER_MIN_WORDS} to {CLEVER_MAX_WORDS.toLocaleString()} words; this field has {words}.
                      {words < CLEVER_MIN_WORDS && st?.configured && mode === 'clever' && (
                        <button type="button" className="ml-1 underline font-bold cursor-pointer" onClick={() => run('humanize')}>Humanize with the AI provider instead</button>
                      )}
                    </p>
                  )}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-700">Text to paste in Clever ({words} words)</span>
                      <button type="button" className={btnPlain} onClick={() => navigator.clipboard.writeText(widget.text).then(() => flash('widget'))}>
                        {copied === 'widget' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
                      </button>
                    </div>
                    <textarea readOnly aria-label="Text to paste in Clever" className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50" rows={mode === 'clever' ? 7 : 14} value={widget.text} />
                    {kind === 'html' && <p className="text-[10px] text-slate-400 mt-1">Headings and lists keep their place. Paragraphs with links or tables are not sent and stay as they are.</p>}
                  </div>
                  {mode === 'clever' && (
                    <div>
                      <span className="font-bold text-slate-700">Humanized result from Clever</span>
                      <textarea aria-label="Humanized result from Clever" className="w-full mt-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden" rows={8} placeholder="Paste Clever's humanized text here" value={pasted} onChange={(e) => setPasted(e.target.value)} />
                    </div>
                  )}
                  {error && <div className="p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-700">{error.text}</div>}
                </div>
                <div className="rounded-xl border border-slate-200 overflow-hidden min-h-[520px] flex flex-col">
                  {widgetId ? (
                    <iframe
                      title="Clever AI"
                      src={cleverEmbedUrl(widgetId)}
                      className="w-full flex-1 min-h-[750px] border-0"
                      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                      allow="clipboard-write"
                      referrerPolicy="origin"
                    />
                  ) : (
                    <p className="p-4 text-xs text-slate-500">No Clever widget is set up.</p>
                  )}
                  <a className="text-[10px] text-slate-400 p-1.5 inline-flex items-center gap-1 justify-end" href="https://cleverhumanizer.ai" target="_blank" rel="noreferrer">
                    Open Clever in a new tab <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {mode === 'history' && (
        <Modal title={`History — ${label}`} subtitle="AI suggestions and restores for this field" status={history ? `${history.length} versions` : 'Loading'} onClose={close} footer={<button type="button" className={btnPlain} onClick={close}>Close</button>}>
          {error && <div className="p-3 rounded-xl text-xs border bg-rose-50 border-rose-200 text-rose-700">{error.text}</div>}
          {!history && <div className="flex justify-center py-8"><Loader2 className="w-4 h-4 animate-spin text-slate-400" /></div>}
          {history?.length === 0 && <p className="text-xs text-slate-500">No AI versions for this field yet.</p>}
          {history?.map((rev) => (
            <div key={rev.id} className="border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <strong className="text-slate-900">{ACTION_LABEL[rev.action]}</strong>
                <span className={`px-1.5 py-0.5 rounded font-bold ${rev.status === 'applied' || rev.status === 'restored' ? 'bg-emerald-50 text-emerald-700' : rev.status === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{rev.status}</span>
                <span className="text-slate-500">{new Date(rev.createdAt).toLocaleString()}</span>
                <span className="text-slate-400">{rev.by} • {rev.engine}</span>
                <span className="ml-auto flex gap-1">
                  <button type="button" className={btnPlain} onClick={() => setOpen(open === `p-${rev.id}` ? null : `p-${rev.id}`)}>Preview</button>
                  <button type="button" className={btnPlain} onClick={() => setOpen(open === `c-${rev.id}` ? null : `c-${rev.id}`)}>Compare with current</button>
                  {rev.original && <button type="button" className={btnPlain} onClick={() => restore(rev, 'original')}>Restore before</button>}
                  <button type="button" className={btnGreen} onClick={() => restore(rev, 'revised')}>Restore this version</button>
                </span>
              </div>
              {open === `p-${rev.id}` && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="p-2 rounded-lg bg-slate-50"><p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Before</p><Preview value={rev.original} kind={kind} /></div>
                  <div className="p-2 rounded-lg bg-emerald-50/50"><p className="text-[10px] font-bold uppercase text-emerald-700 mb-1">This version</p><Preview value={rev.revised} kind={kind} /></div>
                </div>
              )}
              {open === `c-${rev.id}` && (
                <div className="p-2 rounded-lg border border-slate-200">
                  <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Current field → this version</p>
                  <Diff a={kind === 'html' ? plain(value) : value} b={kind === 'html' ? plain(rev.revised) : rev.revised} />
                </div>
              )}
            </div>
          ))}
          <p className="text-[11px] text-slate-400">Restoring puts that text into the field and adds a new history entry; nothing is deleted. Save the job to keep it.</p>
        </Modal>
      )}
    </>
  );
};
