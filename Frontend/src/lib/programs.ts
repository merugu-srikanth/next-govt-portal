import type { PublicJobNotification } from '@/lib/api-client';

/** Internship and apprenticeship notices get their own pages, separate from regular jobs. */
const text = (j: Pick<PublicJobNotification, 'title' | 'postNames'>) => [j.title, ...(j.postNames || [])].join(' | ');

/** "Intern", "Interns", "Internship" — not "International" or "Internal". */
export const isInternship = (j: Pick<PublicJobNotification, 'title' | 'postNames'>) =>
  /\binterns?\b|\binternships?\b/i.test(text(j));

/** "Apprentice", "Apprentices", "Apprenticeship". */
export const isApprenticeship = (j: Pick<PublicJobNotification, 'title' | 'postNames'>) => /\bapprentice(s|ship|ships)?\b/i.test(text(j));

/** Always in the menus, whatever the saved navigation holds. */
export const PROGRAM_NAV = [
  { label: 'Internships', href: '/internships', icon: 'GraduationCap' },
  { label: 'Apprenticeships', href: '/apprenticeships', icon: 'Wrench' }
];

/** Inserts the program links right after "Walk-in Jobs" (or at the end) unless already present. */
export function withProgramLinks<T extends { href: string; label: string; icon?: string }>(links: T[]): T[] {
  const missing = PROGRAM_NAV.filter((p) => !links.some((l) => l.href === p.href)) as unknown as T[];
  if (!missing.length) return links;
  const at = links.findIndex((l) => l.href === '/walk-in-jobs');
  return at === -1 ? [...links, ...missing] : [...links.slice(0, at + 1), ...missing, ...links.slice(at + 1)];
}
