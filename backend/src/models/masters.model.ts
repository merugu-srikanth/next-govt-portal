import { JsonStore } from '../utils/json-store';
import { cleanText } from '../utils/sanitize';

export interface Masters {
  departments: string[];
  qualifications: string[];
  orgTypes: string[];
}

const FILE = 'masters.json';

const DEFAULTS: Masters = {
  departments: [
    'Bank', 'UPSC', 'SSC', 'Railway', 'Defence/Police', 'PSU', 'State PSC', 'Judicial',
    'Post Office', 'Teaching', 'Medical', 'Research', 'Other'
  ],
  qualifications: [
    '10th Pass', '12th/10+2', 'ITI', 'Diploma', 'Graduate', 'Post-Graduate', 'B.Tech/BE',
    'LLB', 'BCA/MCA', 'Medical/MBBS', 'PhD', 'Any Qualification'
  ],
  orgTypes: ['Central Govt', 'State Govt', 'PSU', 'Banking', 'Defence', 'Autonomous']
};

function cleanList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const list = [...new Set(value.map((v) => cleanText(v, 60)).filter(Boolean))].slice(0, 200);
  return list.length ? list : fallback;
}

export class MastersModel {
  public static get(): Masters {
    return JsonStore.read<Masters>(FILE, () => DEFAULTS);
  }

  public static save(patch: Partial<Masters>): Masters {
    const current = this.get();
    const next: Masters = {
      departments: cleanList(patch.departments, current.departments),
      qualifications: cleanList(patch.qualifications, current.qualifications),
      orgTypes: cleanList(patch.orgTypes, current.orgTypes)
    };
    JsonStore.write(FILE, next);
    return next;
  }
}
