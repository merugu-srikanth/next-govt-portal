import { JobAlertSubscription } from '../types/common.types';

export class SubscriptionModel {
  private static subscribers: JobAlertSubscription[] = [
    {
      id: 'sub-1',
      email: 'aspirant.india@example.com',
      preferredStates: ['Telangana', 'Andhra Pradesh'],
      preferredQualifications: ['Graduate'],
      subscribedAt: '2026-09-15T08:00:00Z',
      isActive: true
    }
  ];

  public static async subscribe(
    email: string,
    preferredStates?: string[],
    preferredQualifications?: string[]
  ): Promise<{ subscription: JobAlertSubscription; isNew: boolean }> {
    const normalizedEmail = email.toLowerCase().trim();
    const existing = this.subscribers.find(
      (s) => s.email.toLowerCase() === normalizedEmail
    );

    if (existing) {
      existing.isActive = true;
      if (preferredStates) existing.preferredStates = preferredStates;
      if (preferredQualifications) existing.preferredQualifications = preferredQualifications;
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

    this.subscribers.unshift(newSub);
    return { subscription: { ...newSub }, isNew: true };
  }

  public static async unsubscribe(email: string): Promise<boolean> {
    const normalizedEmail = email.toLowerCase().trim();
    const sub = this.subscribers.find((s) => s.email === normalizedEmail);
    if (!sub) return false;
    sub.isActive = false;
    return true;
  }

  public static async find(): Promise<JobAlertSubscription[]> {
    return [...this.subscribers];
  }
}
