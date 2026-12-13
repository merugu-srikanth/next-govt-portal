/**
 * PIN code of the head post office of a district (India Post data via api.postalpincode.in).
 * Used only for the JobPosting address when the notice itself gives no PIN. Never guessed:
 * returns null when the district has no single matching head post office.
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
  delhi: { city: 'New Delhi', pin: '110001' }, 'jammu and kashmir': { city: 'Srinagar', pin: '190001' },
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

export async function districtPin(district: string | undefined, state: string | undefined): Promise<string | null> {
  const d = (district || '').trim();
  if (!d || d.length < 3 || /all india|anywhere|various|multiple/i.test(d)) return null;
  const key = `${d}|${state || ''}`.toLowerCase();
  if (cache.has(key)) return cache.get(key) ?? null;
  let pin: string | null = null;
  try {
    const res = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(d)}`, {
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 60 * 60 * 24 * 30 }
    } as RequestInit);
    if (res.ok) {
      const body = (await res.json()) as Array<{ PostOffice?: Array<{ BranchType: string; District: string; State: string; Pincode: string }> | null }>;
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
      const heads = (body?.[0]?.PostOffice ?? []).filter(
        (p) => p.BranchType === 'Head Post Office' && norm(p.District) === norm(d) && (!state || norm(p.State) === norm(state))
      );
      const pins = [...new Set(heads.map((p) => p.Pincode))];
      if (pins.length === 1) pin = pins[0];
    }
  } catch {
    pin = null;
  }
  cache.set(key, pin);
  return pin;
}
