/** Tells NavProgress that a page is about to open without a link being tapped (search box, map, "Find jobs"). */
export const PAGE_LOAD_EVENT = 'gca:page-load';

export function startPageLoad(href: string) {
  window.dispatchEvent(new CustomEvent(PAGE_LOAD_EVENT, { detail: href }));
}
