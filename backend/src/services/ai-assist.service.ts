import { cleanHtml } from '../utils/sanitize';

export type AssistAction = 'humanize' | 'improve' | 'explain';
/** text: one line or paragraph; lines: one item per line; html: rich text editor content. */
export type ContentKind = 'text' | 'lines' | 'html';

export interface Explanation {
  summary: string;
  points: string[];
  meaning: string;
  unclear: string[];
  inconsistencies: string[];
}

export interface AssistResult {
  engine: string;
  revised?: string;
  explanation?: Explanation;
  /** Numbers, dates or links from the original that are missing in the result. */
  warnings: string[];
}

export class AiUnavailableError extends Error {}

export const MAX_CONTENT = 30_000;

/** OpenAI compatible chat endpoints and a sensible default model for each. */
const OPENAI_LIKE: Record<string, { url: string; model: string }> = {
  openai: { url: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  deepseek: { url: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  groq: { url: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
  openrouter: { url: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' },
  gemini: { url: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash' }
};

const env = (name: string) => (process.env[name] || '').trim();

function provider() {
  const name = env('AI_PROVIDER').toLowerCase();
  const key = env('AI_API_KEY');
  if (!name || !key) return null;
  if (name === 'anthropic') return { name, key, url: env('AI_BASE_URL') || 'https://api.anthropic.com/v1', model: env('AI_MODEL') || 'claude-haiku-5-5' };
  const preset = OPENAI_LIKE[name];
  const url = env('AI_BASE_URL') || preset?.url;
  const model = env('AI_MODEL') || preset?.model;
  if (!url || !model) return null;
  return { name, key, url: url.replace(/\/+$/, ''), model };
}

/** The Clever AI Humanizer is used only when its API address and key are both set. */
function clever() {
  const url = env('CLEVER_API_URL');
  const key = env('CLEVER_API_KEY');
  return url && key ? { url, key } : null;
}

const RULES = `Hard rules:
- This is a government recruitment notice summary. Keep every fact exactly: names, posts, numbers, vacancies, dates, ages, fees, pay, percentages, URLs, advertisement numbers.
- Do not add any fact, claim, promise or opinion that is not in the input.
- Do not remove any requirement or detail.
- Write in the same language as the input (usually English).
- Reply with the rewritten content only: no preface, no notes, no quotes, no code fences.`;

function formatRule(kind: ContentKind): string {
  if (kind === 'html')
    return `The input is HTML from a rich text editor. Return HTML only, using the same kinds of tags (p, h2, h3, strong, em, u, ul, ol, li, a, table, tr, th, td, br).
Keep the same blocks in the same order: one output paragraph/heading/list for each input one. Keep every <a href="..."> link and its address unchanged. Keep tables as tables.`;
  if (kind === 'lines') return 'The input is a list with one item per line. Return the same number of lines, in the same order, one item per line.';
  return 'Return plain text only (no Markdown, no HTML). Keep it about the same length; a title stays a single line.';
}

const PROMPTS: Record<'humanize' | 'improve', string> = {
  humanize:
    'Rewrite the content so it reads as if a careful human editor wrote it: natural, varied sentence length, plain words, no filler, no clichés such as "in today\'s world" or "delve", no repeated sentence openings.',
  improve:
    'Improve grammar, spelling, sentence structure, clarity and readability. Use a clear professional tone and remove repeated wording. Change as little as needed.'
};

const EXPLAIN = `Explain the content for an admin who must check it before publishing.
Reply with JSON only, in this shape:
{"summary": "two or three sentences", "points": ["important point", "..."], "meaning": "what this content tells a candidate", "unclear": ["statement that is vague or confusing", "..."], "inconsistencies": ["facts that conflict with each other or look wrong", "..."]}
Use empty arrays when there is nothing to report. Do not invent facts.`;

async function chat(system: string, user: string): Promise<{ text: string; engine: string }> {
  const p = provider();
  if (!p) throw new AiUnavailableError('AI is not set up. Add AI_PROVIDER and AI_API_KEY to the API settings.');
  const signal = AbortSignal.timeout(90_000);

  if (p.name === 'anthropic') {
    const res = await fetch(`${p.url}/messages`, {
      method: 'POST',
      signal,
      headers: { 'content-type': 'application/json', 'x-api-key': p.key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: p.model, max_tokens: 8000, temperature: 0.4, system, messages: [{ role: 'user', content: user }] })
    });
    const data = (await res.json().catch(() => ({}))) as { content?: { type: string; text?: string }[]; error?: { message?: string } };
    if (!res.ok) throw new Error(`AI provider error (${res.status}): ${data.error?.message || 'request failed'}`);
    return { text: (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(''), engine: `${p.name}:${p.model}` };
  }

  const res = await fetch(`${p.url}/chat/completions`, {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${p.key}` },
    body: JSON.stringify({
      model: p.model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ]
    })
  });
  const data = (await res.json().catch(() => ({}))) as { choices?: { message?: { content?: string } }[]; error?: { message?: string } };
  if (!res.ok) throw new Error(`AI provider error (${res.status}): ${data.error?.message || 'request failed'}`);
  return { text: data.choices?.[0]?.message?.content || '', engine: `${p.name}:${p.model}` };
}

async function humanizeWithClever(content: string): Promise<{ text: string; engine: string }> {
  const c = clever()!;
  const res = await fetch(c.url, {
    method: 'POST',
    signal: AbortSignal.timeout(90_000),
    headers: { 'content-type': 'application/json', authorization: `Bearer ${c.key}`, 'x-api-key': c.key },
    body: JSON.stringify({ text: content })
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(`Clever Humanizer error (${res.status})`);
  const text = [data.text, data.result, data.output, data.humanized].find((v) => typeof v === 'string') as string | undefined;
  if (!text) throw new Error('Clever Humanizer returned no text');
  return { text, engine: 'clever-humanizer' };
}

const stripFences = (s: string) => s.trim().replace(/^```[a-z]*\s*/i, '').replace(/\s*```$/, '').trim();

const visible = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ');

/** Facts that must survive a rewrite: numbers (with their separators) and link addresses. */
function factTokens(s: string): string[] {
  const numbers = visible(s).match(/\d[\d,./:-]*\d|\d/g) || [];
  const links = s.match(/https?:\/\/[^\s"'<>]+/g) || [];
  return [...new Set([...numbers.map((n) => n.replace(/[.,:/-]+$/, '')), ...links])];
}

function missingFacts(original: string, revised: string): string[] {
  const compact = (x: string) => x.replace(/,/g, '');
  const have = compact(visible(revised) + ' ' + (revised.match(/https?:\/\/[^\s"'<>]+/g) || []).join(' '));
  return factTokens(original).filter((t) => !have.includes(compact(t)));
}

function tidy(kind: ContentKind, text: string): string {
  if (kind === 'html') return cleanHtml(text);
  const plain = text.replace(/<[^>]*>/g, '').replace(/\r/g, '');
  return kind === 'lines' ? plain.split('\n').map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean).join('\n') : plain.trim();
}

function asList(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean).slice(0, 20) : [];
}

export class AiAssistService {
  public static status() {
    const p = provider();
    return {
      configured: Boolean(p),
      provider: p?.name || null,
      model: p?.model || null,
      humanizer: clever() ? 'clever' : p ? 'ai' : 'none',
      // Clever widgets (cleverhumanizer.ai/api) shown inside the editor; their ids are public
      cleverHumanizerWidget: env('CLEVER_HUMANIZER_WIDGET_ID') || null,
      cleverDetectorWidget: env('CLEVER_DETECTOR_WIDGET_ID') || null
    };
  }

  public static async run(action: AssistAction, kind: ContentKind, field: string, content: string): Promise<AssistResult> {
    const label = `Field: ${field}`;

    if (action === 'explain') {
      const { text, engine } = await chat(EXPLAIN, `${label}\n\n${kind === 'html' ? visible(content) : content}`);
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(stripFences(text).replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
      } catch {
        parsed = { summary: stripFences(text) };
      }
      return {
        engine,
        warnings: [],
        explanation: {
          summary: String(parsed.summary || ''),
          points: asList(parsed.points),
          meaning: String(parsed.meaning || ''),
          unclear: asList(parsed.unclear),
          inconsistencies: asList(parsed.inconsistencies)
        }
      };
    }

    let out: { text: string; engine: string };
    if (action === 'humanize' && clever() && kind !== 'html') {
      out = await humanizeWithClever(content);
    } else {
      out = await chat(`${PROMPTS[action]}\n\n${formatRule(kind)}\n\n${RULES}`, `${label}\n\n${content}`);
    }
    const revised = tidy(kind, stripFences(out.text));
    if (!revised) throw new Error('The AI returned an empty result. Try again.');
    const missing = missingFacts(content, revised);
    return {
      engine: out.engine,
      revised,
      warnings: missing.length ? [`Check these facts, they are missing or changed in the result: ${missing.slice(0, 12).join(', ')}`] : []
    };
  }
}
