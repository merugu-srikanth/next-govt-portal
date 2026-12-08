import { JobAlertSubscription } from '../types/common.types';
import { JsonStore } from '../utils/json-store';

const SUBS_FILE = 'subscriptions.json';

export interface SubscriptionInput {
  email: string;
  name?: string;
  phone?: string;
  channels?: string[];
  preferredStates?: string[];
  preferredQualifications?: string[];
  preferredDepartments?: string[];
  preferredOrgTypes?: string[];
}

const FIELDS = [
  'name',
  'phone',
  'channels',
  'preferredStates',
  'preferredQualifications',
  'preferredDepartments',
  'preferredOrgTypes'
] as const;

const INITIAL_SUBS: JobAlertSubscription[] = [
  {
    id: 'sub-1',
    email: 'aspirant.india@example.com',
    preferredStates: ['Telangana', 'Andhra Pradesh'],
    preferredQualifications: ['Graduate'],
    subscribedAt: '2026-09-15T08:00:00Z',
    isActive: true
  }
];

export class SubscriptionModel {
  private static loadSubs(): JobAlertSubscription[] {
    return JsonStore.read<JobAlertSubscription[]>(SUBS_FILE, () => [...INITIAL_SUBS]);
  }

  private static saveSubs(subs: JobAlertSubscription[]): void {
    JsonStore.write(SUBS_FILE, subs);
  }

  public static async subscribe(
    input: SubscriptionInput
  ): Promise<{ subscription: JobAlertSubscription; isNew: boolean }> {
    const subs = this.loadSubs();
    const normalizedEmail = input.email.toLowerCase().trim();
    const existing = subs.find((s) => s.email.toLowerCase() === normalizedEmail);
    const fields: Partial<JobAlertSubscription> = {};
    for (const key of FIELDS) {
      if (input[key] !== undefined) (fields as Record<string, unknown>)[key] = input[key];
    }

    if (existing) {
      Object.assign(existing, fields, { isActive: true });
      this.saveSubs(subs);
      return { subscription: { ...existing }, isNew: false };
    }

    const newSub: JobAlertSubscription = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      email: normalizedEmail,
      preferredStates: [],
      preferredQualifications: [],
      ...fields,
      subscribedAt: new Date().toISOString(),
      isActive: true
    };

    subs.unshift(newSub);
    this.saveSubs(subs);
    return { subscription: { ...newSub }, isNew: true };
  }

  public static async unsubscribe(email: string): Promise<boolean> {
    const subs = this.loadSubs();
    const normalizedEmail = email.toLowerCase().trim();
    const sub = subs.find((s) => s.email.toLowerCase() === normalizedEmail);
    if (!sub) return false;
    sub.isActive = false;
    this.saveSubs(subs);
    return true;
  }

  public static async find(): Promise<JobAlertSubscription[]> {
    return this.loadSubs();
  }
}
