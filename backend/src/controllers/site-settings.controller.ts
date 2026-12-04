import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { SiteSettingsModel } from '../models/site-settings.model';
import { ApiResponseView } from '../views/api-response.view';
import { JsonStore } from '../utils/json-store';

export class SiteSettingsController {
  /**
   * Public endpoint: returns ONLY approved & published branding, colors, logo, favicon, nav & SEO
   */
  public static async getPublicSettings(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const settings = await SiteSettingsModel.getPublished();
      ApiResponseView.success(res, settings, undefined, 'Published site settings loaded');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin endpoint: returns published + pending draft state
   */
  public static async getAdminSettings(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const state = await SiteSettingsModel.getAdminState();
      ApiResponseView.success(res, state, undefined, 'Admin site settings loaded');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Save edits as a pending draft (requires admin approval to go live on Enduser)
   */
  public static async saveDraft(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const state = await SiteSettingsModel.saveDraft(
        req.body,
        req.user?.email || 'admin'
      );
      ApiResponseView.success(
        res,
        state,
        undefined,
        'Theme, branding & SEO changes saved as Pending Approval'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Approve pending draft -> goes live on Enduser immediately
   */
  public static async approvePending(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const state = await SiteSettingsModel.approvePending(req.user?.email || 'admin');
      ApiResponseView.success(
        res,
        state,
        undefined,
        'Site branding, theme colors, logo, favicon & SEO approved and published live'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async rejectPending(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const state = await SiteSettingsModel.rejectPending(
        req.user?.email || 'admin',
        req.body?.rejectionReason
      );
      ApiResponseView.success(
        res,
        state,
        undefined,
        'Pending site settings draft rejected'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async discardDraft(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const state = await SiteSettingsModel.discardDraft();
      ApiResponseView.success(res, state, undefined, 'Pending draft discarded');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upload Logo, Favicon, or OG Image (base64 payload -> saved in /uploads)
   */
  public static async uploadAsset(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { fileName, base64Data } = req.body as {
        fileName?: string;
        base64Data?: string;
      };
      if (!fileName || !base64Data) {
        ApiResponseView.badRequest(res, 'fileName and base64Data are required.');
        return;
      }
      const relativeUrl = JsonStore.saveBase64Asset(fileName, base64Data);
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      ApiResponseView.created(
        res,
        {
          relativeUrl,
          url: `${baseUrl}${relativeUrl}`
        },
        'Asset uploaded successfully'
      );
    } catch (error) {
      next(error);
    }
  }
}
