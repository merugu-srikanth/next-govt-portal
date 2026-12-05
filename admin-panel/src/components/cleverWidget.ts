import { AiKind } from '../services/ai.service';

/** Word limits of the Clever widgets. */
export const CLEVER_LIMITS = { clever: { min: 30, max: 1500 }, detect: { min: 80, max: 3000 } } as const;

export const cleverEmbedUrl = (widgetId: string) =>
  `https://widgets.cleverhumanizer.ai/embed/${encodeURIComponent(widgetId)}?theme=light`;

export const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const REWRITABLE = new Set(['P', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'DIV']);

type Slot = { kind: 'keep'; html: string } | { kind: 'block'; tag: string } | { kind: 'list'; tag: string; items: ('keep' | 'text')[]; kept: string[] };

/**
 * Turns a field into plain text for the Clever widget, one paragraph per block separated by blank lines,
 * and gives back a function that puts the humanized paragraphs into the same places.
 * Rich text keeps its headings and lists; blocks with links or tables are left exactly as they are.
 */
export function prepareForWidget(value: string, kind: AiKind): { text: string; rebuild: (output: string) => string } {
  if (kind === 'text') return { text: value.trim(), rebuild: (out) => out.trim().replace(/\n\s*\n/g, '\n\n') };

  const split = (out: string) => out.replace(/\r/g, '').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);

  if (kind === 'lines') {
    const lines = value.split('\n').map((l) => l.trim()).filter(Boolean);
    return {
      text: lines.join('\n\n'),
      rebuild: (out) => {
        let parts = split(out);
        if (parts.length !== lines.length) parts = out.split('\n').map((l) => l.trim()).filter(Boolean);
        if (parts.length !== lines.length) throw new Error(`Expected ${lines.length} lines but got ${parts.length}. Keep one item per paragraph.`);
        return parts.join('\n');
      }
    };
  }

  const doc = new DOMParser().parseFromString(`<div>${value}</div>`, 'text/html');
  const root = doc.body.firstElementChild!;
  const slots: Slot[] = [];
  const texts: string[] = [];
  const clean = (el: Element) => (el.textContent || '').replace(/\s+/g, ' ').trim();

  root.childNodes.forEach((node) => {
    if (node.nodeType === 3) {
      const t = (node.textContent || '').trim();
      if (t) {
        slots.push({ kind: 'block', tag: 'p' });
        texts.push(t);
      }
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as Element;
    const hasLink = Boolean(el.querySelector('a, table, img'));
    if (REWRITABLE.has(el.tagName) && !hasLink && !el.querySelector('ul, ol') && clean(el)) {
      slots.push({ kind: 'block', tag: el.tagName === 'DIV' ? 'p' : el.tagName.toLowerCase() });
      texts.push(clean(el));
    } else if ((el.tagName === 'UL' || el.tagName === 'OL') && !el.querySelector('table')) {
      const items: ('keep' | 'text')[] = [];
      const kept: string[] = [];
      Array.from(el.children).forEach((li) => {
        if (li.querySelector('a') || !clean(li)) {
          items.push('keep');
          kept.push(li.outerHTML);
        } else {
          items.push('text');
          texts.push(clean(li));
        }
      });
      slots.push({ kind: 'list', tag: el.tagName.toLowerCase(), items, kept });
    } else {
      slots.push({ kind: 'keep', html: el.outerHTML });
    }
  });

  return {
    text: texts.join('\n\n'),
    rebuild: (out) => {
      const parts = split(out);
      if (parts.length !== texts.length)
        throw new Error(`The original has ${texts.length} paragraphs but the pasted text has ${parts.length}. Keep a blank line between paragraphs, as Clever returns them.`);
      let i = 0;
      return slots
        .map((slot) => {
          if (slot.kind === 'keep') return slot.html;
          if (slot.kind === 'block') return `<${slot.tag}>${escapeHtml(parts[i++])}</${slot.tag}>`;
          let k = 0;
          const lis = slot.items.map((it) => (it === 'keep' ? slot.kept[k++] : `<li>${escapeHtml(parts[i++])}</li>`));
          return `<${slot.tag}>${lis.join('')}</${slot.tag}>`;
        })
        .join('');
    }
  };
}

/** Numbers and links in the original that are missing from the result. */
export function missingFacts(original: string, revised: string): string[] {
  const visible = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ');
  const tokens = [
    ...(visible(original).match(/\d[\d,./:-]*\d|\d/g) || []).map((n) => n.replace(/[.,:/-]+$/, '')),
    ...(original.match(/https?:\/\/[^\s"'<>]+/g) || [])
  ];
  const have = (visible(revised) + ' ' + (revised.match(/https?:\/\/[^\s"'<>]+/g) || []).join(' ')).replace(/,/g, '');
  return [...new Set(tokens)].filter((t) => !have.includes(t.replace(/,/g, '')));
}
