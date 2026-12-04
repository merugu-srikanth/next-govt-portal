import { JobAlertSubscription } from '../types/common.types';
import { JsonStore } from '../utils/json-store';

const SUBS_FILE = 'subscriptions.json';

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
    email: string,
    preferredStates?: string[],
    preferredQualifications?: string[]
  ): Promise<{ subscription: JobAlertSubscription; isNew: boolean }> {
    const subs = this.loadSubs();
    const normalizedEmail = email.toLowerCase().trim();
    const existing = subs.find((s) => s.email.toLowerCase() === normalizedEmail);

    if (existing) {
      existing.isActive = true;
      if (preferredStates) existing.preferredStates = preferredStates;
      if (preferredQualifications) existing.preferredQualifications = preferredQualifications;
      this.saveSubs(subs);
      return { subscription: { ...existing }, isNew: false };
    }

    const newSub: JobAlertSubscription = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      email: normalizedEmail,
      preferredStates: preferredStates || [],
      preferredQualifications: preferredQualifications || [],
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
    const sub = subs.find((s) => s.email === normalizedEmail);
    if (!sub) return false;
    sub.isActive = false;
    this.saveSubs(subs);
    return true;
  }

  public static async find(): Promise<JobAlertSubscription[]> {
    return this.loadSubs();
  }
}
