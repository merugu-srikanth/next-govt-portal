/** 3D icons in /public/app/icons: d = departments, q = qualifications, o = kinds of organisation, x = others. */
const at = (path: string) => `/app/icons/${path}.webp`;

const DEPARTMENTS: [RegExp, string][] = [
  [/rail/i, 'railway'], [/bank|insurance/i, 'bank'], [/defen[cs]e.*police/i, 'defence-police'], [/police/i, 'police'], [/defen[cs]e/i, 'defence'],
  [/\bssc\b/i, 'ssc'], [/upsc/i, 'upsc'], [/psc\b/i, 'state-psc'], [/\bpsu\b/i, 'psu'], [/space/i, 'department-of-space'], [/veterinar/i, 'veterinary-university'],
  [/law univ/i, 'national-law-university'], [/film/i, 'film-development-corporation'], [/women|child/i, 'women-child-development'],
  [/health society/i, 'district-health-society'], [/medical/i, 'medical'], [/health/i, 'health'], [/research|scien/i, 'research'],
  [/judiciary/i, 'judiciary'], [/judici|court/i, 'judicial'], [/technical inst/i, 'technical-institute'], [/universit/i, 'state-university'],
  [/teach/i, 'teaching'], [/educat|school/i, 'education'], [/agricult/i, 'agriculture'], [/aviation|airport/i, 'aviation'], [/engineer/i, 'engineering'],
  [/planning/i, 'planning'], [/admin/i, 'administration'], [/^it$|information tech/i, 'it'], [/^other$/i, 'other']
];

export function departmentIcon(name = ''): string {
  return at(`d/${DEPARTMENTS.find(([re]) => re.test(name))?.[1] ?? 'others'}`);
}

const QUALIFICATIONS: [RegExp, string][] = [
  [/^8/, '8th-pass'], [/^10/, '10th-pass'], [/^12|inter/i, '12th-10-2'], [/\biti\b/i, 'iti'], [/m\.?tech|m\.?e\.?$/i, 'm-tech-m-e'], [/b\.?tech|engineer/i, 'b-tech-be'],
  [/diploma/i, 'diploma'], [/post.?grad|m\.?sc|m\.?a\b|master/i, 'post-graduate'], [/ph\.?d|doctor/i, 'phd'], [/mbbs|medical|nurs|pharm/i, 'medical-mbbs'],
  [/mba|pgdm/i, 'mba'], [/bca|mca|computer/i, 'bca-mca'], [/b\.?ed|teach/i, 'b-ed'], [/llb|law/i, 'llb'], [/graduate|degree/i, 'graduate']
];

export function qualificationIcon(name = ''): string {
  return at(`q/${QUALIFICATIONS.find(([re]) => re.test(name.trim()))?.[1] ?? 'any-qualification'}`);
}

export const ICONS = {
  central: at('o/central-govt'),
  state: at('o/state-govt'),
  walkIn: at('x/office-assistant'),
  internship: at('d/education'),
  apprentice: at('d/technical-institute'),
  closing: at('x/job-alerts'),
  upcoming: at('d/planning'),
  trending: at('q/mba'),
  all: at('d/others'),
  alerts: at('x/job-alerts')
};
