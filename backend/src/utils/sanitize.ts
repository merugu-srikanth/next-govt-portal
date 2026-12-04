import sanitizeHtml from 'sanitize-html';

/** Allows only the formatting the admin text editor produces. */
export function cleanHtml(value: unknown): string {
  if (typeof value !== 'string') return '';
  const html = sanitizeHtml(value.slice(0, 100_000), {
    allowedTags: [
      'p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li',
      'a', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'hr'
    ],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer nofollow' })
    }
  }).trim();
  return html.replace(/<[^>]+>|&nbsp;/g, '').trim() ? html : '';
}

/** Plain text only. */
export function cleanText(value: unknown, max = 500): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return sanitizeHtml(String(value), { allowedTags: [], allowedAttributes: {} })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function cleanUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}
