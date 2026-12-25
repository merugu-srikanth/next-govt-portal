/**
 * How the page on screen was opened. After a tap on a link inside the site a long page may show its top part first
 * and add the rest a moment later. A first visit (and every search engine) gets the whole page in the HTML, and so
 * does the Back button, which needs the full height to return to the same place.
 */
let byLink = false;

export function setLinkVisit(value: boolean) {
  byLink = value;
}

export const isPhoneLinkVisit = () => typeof window !== 'undefined' && byLink && window.matchMedia('(max-width: 639.98px)').matches;
