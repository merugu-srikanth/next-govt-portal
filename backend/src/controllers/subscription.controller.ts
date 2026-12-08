import { Request, Response, NextFunction } from 'express';
import { SubscriptionService } from '../services/subscription.service';
import { ApiResponseView } from '../views/api-response.view';

export class SubscriptionController {
  /**
   * POST /api/v1/subscriptions
   * Subscribe an email address for daily sarkari job alerts
   */
  public static async subscribe(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { subscription, isNew } = await SubscriptionService.subscribeUser(req.body || {});

      const message = isNew
        ? 'Successfully subscribed to daily job alerts.'
        : 'Your job alert subscription preferences have been updated.';

      // Send back only what the form needs, never the stored record.
      ApiResponseView.success(
        res,
        { email: subscription.email, channels: subscription.channels || ['email'] },
        undefined,
        message,
        isNew ? 201 : 200
      );
    } catch (error) {
      if (error instanceof Error) {
        ApiResponseView.badRequest(res, error.message);
        return;
      }
      next(error);
    }
  }

  /**
   * POST /api/v1/subscriptions/unsubscribe
   * Unsubscribe email from notifications
   */
  public static async unsubscribe(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        ApiResponseView.badRequest(res, 'Email address is required.');
        return;
      }

      const success = await SubscriptionService.unsubscribeUser(email);
      if (!success) {
        ApiResponseView.notFound(res, 'Subscriber email not found.');
        return;
      }

      ApiResponseView.success(
        res,
        { email, unsubscribed: true },
        undefined,
        'Successfully unsubscribed from alerts.'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/subscriptions
   * List subscribers (Admin)
   */
  public static async getSubscribers(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const subscribers = await SubscriptionService.getAllSubscribers();
      ApiResponseView.success(
        res,
        subscribers,
        undefined,
        `Retrieved ${subscribers.length} subscribers`
      );
    } catch (error) {
      next(error);
    }
  }
}
