import { slugify } from './api-client';
import type { JobNotification } from '@/types/job';

/** The 28 States and 8 UTs, with the spellings notifications use for them. */
export interface MapState {
  code: string;
  /** Region id in the amCharts India map. */
  amId: string;
  name: string;
  slug: string;
  /** Other spellings used in notifications, as slugs. */
  aliases?: string[];
}

export const MAP_STATES: MapState[] = [
  { code: 'JK', amId: 'IN-JK', name: 'Jammu & Kashmir', slug: 'jammu-and-kashmir', aliases: ['jammu-kashmir'] },
  { code: 'LA', amId: 'IN-LK', name: 'Ladakh', slug: 'ladakh' },
  { code: 'CH', amId: 'IN-CH', name: 'Chandigarh', slug: 'chandigarh' },
  { code: 'PB', amId: 'IN-PB', name: 'Punjab', slug: 'punjab' },
  { code: 'HP', amId: 'IN-HP', name: 'Himachal Pradesh', slug: 'himachal-pradesh' },
  { code: 'UK', amId: 'IN-UK', name: 'Uttarakhand', slug: 'uttarakhand' },
  { code: 'RJ', amId: 'IN-RJ', name: 'Rajasthan', slug: 'rajasthan' },
  { code: 'HR', amId: 'IN-HR', name: 'Haryana', slug: 'haryana' },
  { code: 'DL', amId: 'IN-DL', name: 'Delhi', slug: 'delhi', aliases: ['delhi-nct', 'new-delhi', 'nct-of-delhi'] },
  { code: 'UP', amId: 'IN-UP', name: 'Uttar Pradesh', slug: 'uttar-pradesh' },
  { code: 'BR', amId: 'IN-BR', name: 'Bihar', slug: 'bihar' },
  { code: 'SK', amId: 'IN-SK', name: 'Sikkim', slug: 'sikkim' },
  { code: 'AR', amId: 'IN-AR', name: 'Arunachal Pradesh', slug: 'arunachal-pradesh' },
  { code: 'GJ', amId: 'IN-GJ', name: 'Gujarat', slug: 'gujarat' },
  { code: 'MP', amId: 'IN-MP', name: 'Madhya Pradesh', slug: 'madhya-pradesh' },
  { code: 'CG', amId: 'IN-CG', name: 'Chhattisgarh', slug: 'chhattisgarh' },
  { code: 'JH', amId: 'IN-JH', name: 'Jharkhand', slug: 'jharkhand' },
  { code: 'WB', amId: 'IN-WB', name: 'West Bengal', slug: 'west-bengal' },
  { code: 'AS', amId: 'IN-AS', name: 'Assam', slug: 'assam' },
  { code: 'NL', amId: 'IN-NL', name: 'Nagaland', slug: 'nagaland' },
  { code: 'DN', amId: 'IN-DH', name: 'Dadra & Nagar Haveli and Daman & Diu', slug: 'dadra-and-nagar-haveli-and-daman-and-diu', aliases: ['dadra-nagar-haveli-and-daman-diu', 'daman-and-diu', 'dadra-and-nagar-haveli'] },
  { code: 'MH', amId: 'IN-MH', name: 'Maharashtra', slug: 'maharashtra' },
  { code: 'TG', amId: 'IN-TS', name: 'Telangana', slug: 'telangana' },
  { code: 'OD', amId: 'IN-OD', name: 'Odisha', slug: 'odisha', aliases: ['orissa'] },
  { code: 'ML', amId: 'IN-ML', name: 'Meghalaya', slug: 'meghalaya' },
  { code: 'MN', amId: 'IN-MN', name: 'Manipur', slug: 'manipur' },
  { code: 'GA', amId: 'IN-GA', name: 'Goa', slug: 'goa' },
  { code: 'KA', amId: 'IN-KA', name: 'Karnataka', slug: 'karnataka' },
  { code: 'AP', amId: 'IN-AP', name: 'Andhra Pradesh', slug: 'andhra-pradesh' },
  { code: 'TR', amId: 'IN-TR', name: 'Tripura', slug: 'tripura' },
  { code: 'MZ', amId: 'IN-MZ', name: 'Mizoram', slug: 'mizoram' },
  { code: 'LD', amId: 'IN-LD', name: 'Lakshadweep', slug: 'lakshadweep' },
  { code: 'KL', amId: 'IN-KL', name: 'Kerala', slug: 'kerala' },
  { code: 'TN', amId: 'IN-TN', name: 'Tamil Nadu', slug: 'tamil-nadu' },
  { code: 'PY', amId: 'IN-PY', name: 'Puducherry', slug: 'puducherry', aliases: ['pondicherry'] },
  { code: 'AN', amId: 'IN-AN', name: 'Andaman & Nicobar Islands', slug: 'andaman-and-nicobar-islands', aliases: ['andaman-nicobar-islands', 'andaman-and-nicobar'] }
];

/** Finds the map state a notification's state name refers to. */
export function findMapState(stateName: string): MapState | undefined {
  const s = slugify(stateName.replace(/&/g, ' and '));
  const plain = slugify(stateName);
  return MAP_STATES.find((m) => m.slug === s || m.slug === plain || m.aliases?.includes(s) || m.aliases?.includes(plain));
}

/** True when the notification names this state. */
export function jobInState(job: Pick<JobNotification, 'state'>, slug: string): boolean {
  return (job.state || []).some((name) => findMapState(name)?.slug === slug);
}
