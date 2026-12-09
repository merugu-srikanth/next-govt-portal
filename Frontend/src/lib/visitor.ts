/**
 * Things a visitor chooses on this device: cookie consent, date of birth for age checks,
 * and whether the job-alerts popup was skipped. Stored in localStorage only, never sent anywhere.
 */

export type Consent = {
  /** Visitor statistics (Google Analytics, Clarity, etc.) */
  analytics: boolean;
  /** Personalised ads. When false, ads (if any) are non-personalised. */
  ads: boolean;
  /** Remember choices such as date of birth on this device. */
  preferences: boolean;
  choice: 'all' | 'partial' | 'none';
  at: string;
};

export type Profile = { dob: string; category?: string };

const CONSENT_KEY = 'gca_consent_v1';
const PROFILE_KEY = 'gca_profile_v1';
const POPUP_SKIP_KEY = 'gca_alerts_popup_skip';
const SUBSCRIBED_KEY = 'gca_alerts_subscribed';

export const CONSENT_EVENT = 'gca:consent';
export const CONSENT_OPEN_EVENT = 'gca:consent-open';
export const PROFILE_EVENT = 'gca:profile';

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: the feature simply does not remember */
  }
}

export const getConsent = () => read<Consent>(CONSENT_KEY);

export function saveConsent(c: Omit<Consent, 'at'>) {
  const value: Consent = { ...c, at: new Date().toISOString() };
  write(CONSENT_KEY, value);
  if (!value.preferences) write(PROFILE_KEY, null);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export const getProfile = () => read<Profile>(PROFILE_KEY);

/** Saved only when the visitor allowed preferences; otherwise kept for this page view only. */
let sessionProfile: Profile | null = null;
export function saveProfile(p: Profile | null) {
  sessionProfile = p;
  if (getConsent()?.preferences !== false) write(PROFILE_KEY, p);
  window.dispatchEvent(new CustomEvent(PROFILE_EVENT, { detail: p }));
}
export const currentProfile = () => getProfile() || sessionProfile;

export const markSubscribed = () => write(SUBSCRIBED_KEY, true);
export const isSubscribed = () => read<boolean>(SUBSCRIBED_KEY) === true;

/** The alerts popup stays hidden for 3 days after "Skip". */
export const skipAlertsPopup = () => write(POPUP_SKIP_KEY, Date.now());
export function alertsPopupSkipped(): boolean {
  const at = read<number>(POPUP_SKIP_KEY);
  return typeof at === 'number' && Date.now() - at < 3 * 24 * 60 * 60 * 1000;
}

/** Whole years between a birth date and another date (both YYYY-MM-DD). */
export function ageOn(birth: string, date: string): { years: number; months: number } {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [y, m, d] = date.split('-').map(Number);
  let months = (y - by) * 12 + (m - bm) - (d < bd ? 1 : 0);
  if (months < 0) months = 0;
  return { years: Math.floor(months / 12), months: months % 12 };
}
