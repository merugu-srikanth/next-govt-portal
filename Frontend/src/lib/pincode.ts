/**
 * PIN code of the head post office of a district (India Post data via api.postalpincode.in).
 * Used only for the JobPosting address when the notice itself gives no PIN. Never guessed:
 * returns null when the district has no single matching head post office.
 */
const cache = new Map<string, string | null>();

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
