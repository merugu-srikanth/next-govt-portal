import { Request, Response, NextFunction } from 'express';
import { ContactService } from '../services/contact.service';
import { ApiResponseView } from '../views/api-response.view';

export class ContactController {
  /**
   * POST /api/v1/contact
   * Submit candidate feedback or correction inquiry
   */
  public static async submitInquiry(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { name, email, topic, message } = req.body;
      const created = await ContactService.submitInquiry({
        name,
        email,
        topic: topic || 'General Inquiry',
        message
      });

      ApiResponseView.created(
        res,
        created,
        'Your message has been submitted. Our editorial team will review it within 24 business hours.'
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
   * GET /api/v1/contact
   * List contact messages (Admin)
   */
  public static async getInquiries(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const inquiries = await ContactService.getAllInquiries();
      ApiResponseView.success(
        res,
        inquiries,
        undefined,
        `Retrieved ${inquiries.length} contact inquiries`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/contact/:id/resolve
   * Mark message as resolved (Admin)
   */
  public static async resolveInquiry(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const success = await ContactService.resolveInquiry(id);

      if (!success) {
        ApiResponseView.notFound(res, `Inquiry '${id}' not found.`);
        return;
      }

      ApiResponseView.success(
        res,
        { id, isResolved: true },
        undefined,
        'Inquiry marked as resolved'
      );
    } catch (error) {
      next(error);
    }
  }
}
