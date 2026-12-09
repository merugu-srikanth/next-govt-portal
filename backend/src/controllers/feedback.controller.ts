import { Request, Response, NextFunction } from 'express';
import { FeedbackModel } from '../models/feedback.model';
import { ApiResponseView } from '../views/api-response.view';

/**
 * Plain text only: no HTML tags, code, scripts or links.
 * Returns the cleaned text, or throws with a message the visitor can act on.
 */
export function plainText(value: unknown, field: string, max: number, required = false): string {
  const text = typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim() : '';
  if (!text) {
    if (required) throw new Error(`Please write your ${field}.`);
    return '';
  }
  if (text.length > max) throw new Error(`Your ${field} is too long (max ${max} characters).`);
  if (/[<>{}`\\]|&#|&[a-z]+;|javascript:|data:|vbscript:|\bon[a-z]+\s*=|https?:\/\/|www\./i.test(text)) {
    throw new Error('Please write plain text only, without HTML, code or links.');
  }
  return text;
}

export class FeedbackController {
  /** POST /public/feedback — a visitor's feedback or review for a page. */
  public static async submit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      // Hidden field bots fill in: accept quietly, store nothing.
      if (typeof body.website === 'string' && body.website.trim()) {
        ApiResponseView.success(res, { received: true }, undefined, 'Thank you for your feedback.');
        return;
      }
      const pagePath = typeof body.pagePath === 'string' ? body.pagePath.trim() : '';
      if (!/^\/[a-z0-9\-_/]{0,200}$/i.test(pagePath)) throw new Error('Unknown page.');

      const rating = Number(body.rating);
      const helpful = body.helpful === 'yes' || body.helpful === 'no' ? body.helpful : undefined;
      const message = plainText(body.message, 'feedback', 1000, !helpful && !rating);
      const name = plainText(body.name, 'name', 60);
      const pageTitle = plainText(String(body.pageTitle || '').replace(/[<>{}`\\]/g, ''), 'page title', 200);

      await FeedbackModel.create({
        pagePath,
        pageTitle,
        message,
        ...(name ? { name } : {}),
        ...(helpful ? { helpful } : {}),
        ...(Number.isInteger(rating) && rating >= 1 && rating <= 5 ? { rating } : {})
      });
      ApiResponseView.created(res, { received: true }, 'Thank you! Your feedback helps us improve this page.');
    } catch (error) {
      if (error instanceof Error) {
        ApiResponseView.badRequest(res, error.message);
        return;
      }
      next(error);
    }
  }

  /** GET /admin/feedback */
  public static async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const items = await FeedbackModel.list();
      ApiResponseView.success(res, items, undefined, `Retrieved ${items.length} feedback entries`);
    } catch (error) {
      next(error);
    }
  }

  /** PATCH /admin/feedback/:id  { status: 'new' | 'read' } */
  public static async setStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = req.body?.status === 'new' ? 'new' : 'read';
      const ok = await FeedbackModel.setStatus(String(req.params.id), status);
      if (!ok) {
        ApiResponseView.notFound(res, 'Feedback not found.');
        return;
      }
      ApiResponseView.success(res, { id: req.params.id, status }, undefined, 'Updated');
    } catch (error) {
      next(error);
    }
  }

  /** DELETE /admin/feedback/:id */
  public static async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ok = await FeedbackModel.remove(String(req.params.id));
      if (!ok) {
        ApiResponseView.notFound(res, 'Feedback not found.');
        return;
      }
      ApiResponseView.success(res, { id: req.params.id, deleted: true }, undefined, 'Deleted');
    } catch (error) {
      next(error);
    }
  }
}
