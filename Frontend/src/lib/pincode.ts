/**
 * PIN code of the main post office of a district (India Post data via api.postalpincode.in).
 * Used only for the JobPosting address when the notice itself gives no PIN. Only real India Post PINs:
 * returns null when India Post knows no office for the district.
 */
const cache = new Map<string, string | null>();

/** Delhi GPO – used for all-India recruitments, whose address locality is New Delhi. */
export const NEW_DELHI_PIN = '110001';

/** Capital city + its general post office PIN per state/UT, for notices that name no district.
 *  Static, so the address never depends on the India Post API being reachable. */
export const STATE_CAPITAL: Record<string, { city: string; pin: string }> = {
  'andhra pradesh': { city: 'Amaravati', pin: '522020' }, 'arunachal pradesh': { city: 'Itanagar', pin: '791111' },
  assam: { city: 'Guwahati', pin: '781001' }, bihar: { city: 'Patna', pin: '800001' },
  chhattisgarh: { city: 'Raipur', pin: '492001' }, goa: { city: 'Panaji', pin: '403001' },
  gujarat: { city: 'Gandhinagar', pin: '382010' }, haryana: { city: 'Chandigarh', pin: '160017' },
  'himachal pradesh': { city: 'Shimla', pin: '171001' }, jharkhand: { city: 'Ranchi', pin: '834001' },
  karnataka: { city: 'Bengaluru', pin: '560001' }, kerala: { city: 'Thiruvananthapuram', pin: '695001' },
  'madhya pradesh': { city: 'Bhopal', pin: '462001' }, maharashtra: { city: 'Mumbai', pin: '400001' },
  manipur: { city: 'Imphal', pin: '795001' }, meghalaya: { city: 'Shillong', pin: '793001' },
  mizoram: { city: 'Aizawl', pin: '796001' }, nagaland: { city: 'Kohima', pin: '797001' },
  odisha: { city: 'Bhubaneswar', pin: '751001' }, punjab: { city: 'Chandigarh', pin: '160017' },
  rajasthan: { city: 'Jaipur', pin: '302001' }, sikkim: { city: 'Gangtok', pin: '737101' },
  'tamil nadu': { city: 'Chennai', pin: '600001' }, telangana: { city: 'Hyderabad', pin: '500001' },
  tripura: { city: 'Agartala', pin: '799001' }, 'uttar pradesh': { city: 'Lucknow', pin: '226001' },
  uttarakhand: { city: 'Dehradun', pin: '248001' }, 'west bengal': { city: 'Kolkata', pin: '700001' },
  delhi: { city: 'New Delhi', pin: '110001' },
  'andaman and nicobar islands': { city: 'Port Blair', pin: '744101' }, lakshadweep: { city: 'Kavaratti', pin: '682555' },
  'dadra and nagar haveli and daman and diu': { city: 'Daman', pin: '396210' }, 'jammu and kashmir': { city: 'Srinagar', pin: '190001' },
  'jammu & kashmir': { city: 'Srinagar', pin: '190001' }, ladakh: { city: 'Leh', pin: '194101' },
  puducherry: { city: 'Puducherry', pin: '605001' }, chandigarh: { city: 'Chandigarh', pin: '160017' }
};

/** GPO PIN when the district is itself a state capital (Mumbai, Lucknow, Kolkata...), for districts with several head post offices. */
export function cityPin(district: string | undefined): string | null {
  const n = (district || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!n) return null;
  const hit = Object.values(STATE_CAPITAL).find((c) => c.city.toLowerCase().replace(/[^a-z]/g, '') === n);
  return hit?.pin ?? null;
}

/** Placeholders the extractor writes when a notice names no real district. */
export function realDistrict(district: string | undefined): string | undefined {
  const d = (district || '').trim();
  return d.length >= 3 && !/all india|anywhere|various|multiple|not (stated|specified|mentioned)|^n\/?a$/i.test(d) ? d : undefined;
}

/** Districts India Post still files under an older name or under their headquarters town. */
const DISTRICT_ALIASES: Record<string, string> = {
  thoothukudi: 'Tuticorin', annamayya: 'Rayachoti', prayagraj: 'Allahabad', ayodhya: 'Faizabad',
  gurugram: 'Gurgaon', mysuru: 'Mysore', belagavi: 'Belgaum', kalaburagi: 'Gulbarga', sambhal: 'Sambhal'
};

/** Main PIN of districts that have no post office of the same name (the district headquarters town). */
const DISTRICT_PINS: Record<string, string> = {
  navimumbai: '400703', kamrupmetropolitan: '781001', southandaman: '744101', dakshindinajpur: '733101',
  imphalwest: '795001', durg: '491001', khordha: '751001', sakti: '495689', kalahandi: '766001',
  thoothukudi: '628001', annamayya: '516269'
};

interface PostOffice { BranchType: string; District: string; State: string; Pincode: string }

async function lookup(name: string): Promise<PostOffice[]> {
  const res = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(name)}`, {
    signal: AbortSignal.timeout(4000),
    next: { revalidate: 60 * 60 * 24 * 30 }
  } as RequestInit);
  if (!res.ok) throw new Error(`PIN lookup ${res.status}`);
  const body = (await res.json()) as Array<{ PostOffice?: PostOffice[] | null }>;
  return body?.[0]?.PostOffice ?? [];
}

export async function districtPin(district: string | undefined, state: string | undefined): Promise<string | null> {
  const d = realDistrict(district);
  if (!d) return null;
  const key = `${d}|${state || ''}`.toLowerCase();
  if (cache.has(key)) return cache.get(key) ?? null;
  const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '');
  if (DISTRICT_PINS[norm(d)]) return DISTRICT_PINS[norm(d)];
  try {
    const alias = DISTRICT_ALIASES[norm(d)];
    let offices = await lookup(d);
    if (!offices.length && alias) offices = await lookup(alias);
    const inState = offices.filter((p) => !state || norm(p.State) === norm(state));
    const inDistrict = inState.filter((p) => [d, alias].some((n) => n && norm(p.District) === norm(n)));
    // Head post office first, else any office of the district, else an office carrying its name.
    const pool = [inDistrict.filter((p) => p.BranchType === 'Head Post Office'), inDistrict, inState].find((l) => l.length) ?? [];
    const pin = pool.map((p) => p.Pincode).sort()[0] ?? null;
    cache.set(key, pin);
    return pin;
  } catch {
    return null; // not cached: try again on the next request
  }
}
