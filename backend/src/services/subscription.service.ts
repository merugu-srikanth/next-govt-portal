import { SubscriptionModel, SubscriptionInput } from '../models/subscription.model';

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Keeps only short, clean strings from a list sent by the browser. */
function cleanList(value: unknown, max = 40): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out = value
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, 80))
    .filter(Boolean);
  return Array.from(new Set(out)).slice(0, max);
}

export class SubscriptionService {
  public static async subscribeUser(body: Record<string, unknown>) {
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    if (!email) throw new Error('Email address is required for job alerts.');
    if (!EMAIL_RX.test(email) || email.length > 120) throw new Error('Please enter a valid email address.');

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    let phone = typeof body.phone === 'string' ? body.phone.replace(/[\s-]/g, '') : '';
    phone = phone.replace(/^(\+91|0091|91)(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '');
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      throw new Error('Please enter a valid 10-digit Indian mobile number.');
    }

    const channels = (cleanList(body.channels) || ['email']).filter((c) => ['push', 'email', 'whatsapp'].includes(c));
    const pushToken =
      typeof body.pushToken === 'string' && /^[\w:-]{20,400}$/.test(body.pushToken) ? body.pushToken : undefined;
    if (channels.includes('whatsapp') && !phone) {
      throw new Error('Please enter your WhatsApp mobile number for WhatsApp alerts.');
    }

    const input: SubscriptionInput = {
      email,
      name: name || undefined,
      phone: phone || undefined,
      channels: channels.length ? channels : ['email'],
      preferredStates: cleanList(body.preferredStates),
      preferredQualifications: cleanList(body.preferredQualifications),
      preferredDepartments: cleanList(body.preferredDepartments),
      preferredOrgTypes: cleanList(body.preferredOrgTypes),
      pushToken
    };
    return await SubscriptionModel.subscribe(input);
  }

  public static async unsubscribeUser(email: string) {
    return await SubscriptionModel.unsubscribe(email);
  }

  public static async getAllSubscribers() {
    return await SubscriptionModel.find();
  }
}
