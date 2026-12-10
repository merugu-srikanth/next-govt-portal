'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { CheckCircle2, MessageSquareText, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';

/** Same rule as the server: plain words only, no HTML, code or links. */
const NOT_PLAIN = /[<>{}`\\]|&#|&[a-z]+;|javascript:|data:|vbscript:|\bon[a-z]+\s*=|https?:\/\/|www\./i;

/**
 * "Was this page helpful?" + stars + a short message, shown at the end of every page.
 * Saved to our database for the editorial team; nothing is shown publicly.
 */
export default function PageFeedback({ inline = false }: { inline?: boolean }) {
  // inline: placed inside a page (e.g. above Similar jobs) instead of in its own centred strip above the footer.
  const wrap = inline ? "no-print mt-8 w-full" : "no-print mx-auto my-6 w-full max-w-3xl px-4";
  const pathname = usePathname() || '/';
  const [helpful, setHelpful] = useState<'yes' | 'no' | ''>('');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [trap, setTrap] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!helpful && !rating && !message.trim()) return setError('Tap a thumb, give stars or write a few words.');
    if (NOT_PLAIN.test(message) || NOT_PLAIN.test(name)) {
      return setError('Please write plain text only, without HTML, code or links.');
    }
    setState('sending');
    try {
      const res = await fetch(`${SITE_CONFIG.apiUrl}/public/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pagePath: pathname,
          pageTitle: document.title.slice(0, 200),
          helpful: helpful || undefined,
          rating: rating || undefined,
          message: message.trim(),
          name: name.trim(),
          website: trap
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error?.message || json?.message || 'Could not send. Please try again.');
      setState('done');
    } catch (err) {
      setState('idle');
      setError(err instanceof Error ? err.message : 'Could not send. Please try again.');
    }
  };

  if (state === 'done') {
    return (
      <section className={wrap} aria-live="polite">
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> Thank you! Your feedback helps us improve this page.
        </div>
      </section>
    );
  }

  const thumb = (value: 'yes' | 'no') =>
    `inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-bold ${
      helpful === value
        ? value === 'yes' ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-rose-600 bg-rose-50 text-rose-800'
        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
    }`;

  return (
    <section className={wrap} aria-labelledby="page-feedback-title">
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 id="page-feedback-title" className="flex items-center gap-2 text-base font-bold text-slate-900">
          <MessageSquareText className="h-5 w-5 text-blue-700" aria-hidden /> Was this page helpful?
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={thumb('yes')} aria-pressed={helpful === 'yes'} onClick={() => setHelpful(helpful === 'yes' ? '' : 'yes')}>
            <ThumbsUp className="h-4 w-4" aria-hidden /> Yes
          </button>
          <button type="button" className={thumb('no')} aria-pressed={helpful === 'no'} onClick={() => setHelpful(helpful === 'no' ? '' : 'no')}>
            <ThumbsDown className="h-4 w-4" aria-hidden /> No
          </button>
          <span className="ml-1 flex items-center" role="radiogroup" aria-label="Rate this page">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                onClick={() => setRating(rating === n ? 0 : n)}
                className="p-0.5"
              >
                <Star className={`h-6 w-6 ${n <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} aria-hidden />
              </button>
            ))}
          </span>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-slate-700">
          Your feedback or review (optional)
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="What was useful? Anything wrong or missing on this page?"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="block flex-1 space-y-1 text-xs font-semibold text-slate-700">
            Your name (optional)
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              className="min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </label>
          {/* Left empty by people; bots fill it in. */}
          <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button
            type="submit"
            disabled={state === 'sending'}
            className="min-h-10 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {state === 'sending' ? 'Sending…' : 'Send feedback'}
          </button>
        </div>
        {error && <p className="text-sm font-semibold text-rose-700" role="alert">{error}</p>}
        <p className="text-[11px] text-slate-500">Plain text only. Please do not share phone numbers or personal details.</p>
      </form>
    </section>
  );
}
