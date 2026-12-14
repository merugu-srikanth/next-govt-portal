/**
 * Keeps page titles inside the 50–60 character range search engines show.
 * Returns the value for Next metadata `title` plus the final text (for og:title).
 */
const MAX = 60;
const SEPARATORS = /\s+[–—|:-]\s+|:\s+/;

function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : text.slice(0, max)).replace(/[\s,;:–—|-]+$/, '');
}

/** keepDetail: job pages, where the words after a dash tell sibling posts apart. */
export function fitTitle(base: string, brand: string, keepDetail = false): { title: string | { absolute: string }; full: string } {
  const clean = base.replace(/\s+/g, ' ').replace(/[\s,]+$/, '').trim();
  const withBrand = (t: string) => `${t} | ${brand}`;

  if (withBrand(clean).length <= MAX) return { title: clean, full: withBrand(clean) };
  if (clean.length <= MAX && clean.length >= 40) return { title: { absolute: clean }, full: clean };

  // Drop trailing parts after a separator ("Main part – extra words")
  const parts = keepDetail ? [clean] : clean.split(SEPARATORS);
  for (let n = parts.length - 1; n >= 1; n--) {
    const head = parts.slice(0, n).join(' – ').trim();
    if (head.length < 20) break;
    if (withBrand(head).length <= MAX) return { title: head, full: withBrand(head) };
    if (head.length <= MAX && head.length >= 40) return { title: { absolute: head }, full: head };
  }

  const short = cutAtWord(clean, MAX);
  return { title: { absolute: short }, full: short };
}

/** Meta description within 160 characters, cut at a word and ended cleanly. */
export function fitDescription(text: string, max = 158): string {
  const clean = (text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > 100 ? cut.slice(0, space) : cut).replace(/[\s,;:–—-]+$/, '')}…`;
}
