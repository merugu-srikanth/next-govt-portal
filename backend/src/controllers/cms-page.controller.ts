import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { CmsPageModel } from '../models/cms-page.model';
import { ApiResponseView } from '../views/api-response.view';
import { ApprovalStatus } from '../types/common.types';

export class CmsPageController {
  public static async getPublicPages(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const pages = await CmsPageModel.findPublicAll();
      ApiResponseView.success(res, pages, undefined, `Loaded ${pages.length} approved pages`);
    } catch (error) {
      next(error);
    }
  }

  public static async getPublicPageBySlug(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const page = await CmsPageModel.findBySlug(req.params.slug, true);
      if (!page) {
        ApiResponseView.notFound(res, `Approved page '${req.params.slug}' not found.`);
        return;
      }
      ApiResponseView.success(res, page, undefined, `Loaded approved page '${page.slug}'`);
    } catch (error) {
      next(error);
    }
  }

  public static async getAllPages(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const status = (req.query.approvalStatus as ApprovalStatus | 'all' | undefined) || 'all';
      const pages = await CmsPageModel.findAll(status);
      ApiResponseView.success(res, pages, undefined, `Loaded ${pages.length} CMS pages`);
    } catch (error) {
      next(error);
    }
  }

  public static async getPageBySlug(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const page = await CmsPageModel.findBySlug(req.params.slug, false);
      if (!page) {
        ApiResponseView.notFound(res, `CMS page '${req.params.slug}' not found.`);
        return;
      }
      ApiResponseView.success(res, page, undefined, `Loaded CMS page '${page.slug}'`);
    } catch (error) {
      next(error);
    }
  }

  public static async upsertPageDraft(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const slug = req.params.slug || req.body?.slug || req.body?.title;
      if (!slug) {
        ApiResponseView.badRequest(res, 'Page slug or title is required.');
        return;
      }
      if (req.user?.role === 'editor') delete req.body?.isActive;
      const saved = await CmsPageModel.upsertDraft(
        slug,
        req.body,
        req.user?.email || 'admin'
      );
      ApiResponseView.success(
        res,
        saved,
        undefined,
        'Page draft saved and queued for Admin Approval'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async bulkCreatePages(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const items = Array.isArray(req.body) ? req.body : req.body?.pages;
      if (!Array.isArray(items) || items.length === 0) {
        ApiResponseView.badRequest(res, 'Provide a non-empty array of pages.');
        return;
      }
      if (req.user?.role === 'editor') {
        items.forEach((item) => delete item?.isActive);
      }
      const created = await CmsPageModel.createMany(items, req.user?.email || 'admin');
      ApiResponseView.created(
        res,
        { count: created.length, pages: created },
        `Bulk uploaded ${created.length} CMS pages into Pending Approval queue`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async updatePageApproval(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { idOrSlug } = req.params;
      const { approvalStatus, rejectionReason } = req.body as {
        approvalStatus: ApprovalStatus;
        rejectionReason?: string;
      };
      if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
        ApiResponseView.badRequest(res, 'Invalid approvalStatus.');
        return;
      }
      const updated = await CmsPageModel.setApproval(
        idOrSlug,
        approvalStatus,
        req.user?.email || 'admin',
        rejectionReason
      );
      if (!updated) {
        ApiResponseView.notFound(res, `CMS page '${idOrSlug}' not found.`);
        return;
      }
      ApiResponseView.success(
        res,
        updated,
        undefined,
        `Page '${updated.slug}' marked as ${approvalStatus}`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async bulkUpdateApproval(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { ids, approvalStatus, rejectionReason } = req.body as {
        ids: string[];
        approvalStatus: ApprovalStatus;
        rejectionReason?: string;
      };
      if (!Array.isArray(ids) || ids.length === 0) {
        ApiResponseView.badRequest(res, 'ids array is required.');
        return;
      }
      const count = await CmsPageModel.bulkSetApproval(
        ids,
        approvalStatus,
        req.user?.email || 'admin',
        rejectionReason
      );
      ApiResponseView.success(
        res,
        { updatedCount: count, approvalStatus },
        undefined,
        `${count} pages marked as ${approvalStatus}`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async deletePage(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const deleted = await CmsPageModel.delete(req.params.idOrSlug);
      if (!deleted) {
        ApiResponseView.notFound(res, `Page '${req.params.idOrSlug}' not found.`);
        return;
      }
      ApiResponseView.success(res, { deleted: true }, undefined, 'CMS page deleted');
    } catch (error) {
      next(error);
    }
  }
}
