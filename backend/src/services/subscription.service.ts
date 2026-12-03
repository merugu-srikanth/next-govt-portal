import { SubscriptionModel } from '../models/subscription.model';

export class SubscriptionService {
  public static async subscribeUser(
    email: string,
    preferredStates?: string[],
    preferredQualifications?: string[]
  ) {
    if (!email) {
      throw new Error('Email address is required for alert subscription.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email address format.');
    }

    return await SubscriptionModel.subscribe(
      email,
      preferredStates,
      preferredQualifications
    );
  }

  public static async unsubscribeUser(email: string) {
    return await SubscriptionModel.unsubscribe(email);
  }

  public static async getAllSubscribers() {
    return await SubscriptionModel.find();
  }
}
