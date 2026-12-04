import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { StateService } from '../services/state.service';
import { ApiResponseView } from '../views/api-response.view';
import { StateView } from '../views/state.view';
import { IndianRegion, StateQueryFilters } from '../types/state.types';
import { ApprovalStatus } from '../types/common.types';

export class StateController {
  public static async getPublicStates(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const filters: StateQueryFilters = {
        region: req.query.region as IndianRegion | undefined,
        search: req.query.search as string | undefined,
        isUnionTerritory:
          req.query.isUnionTerritory !== undefined
            ? req.query.isUnionTerritory === 'true'
            : undefined,
        onlyApproved: true
      };

      const states = await StateService.getStates(filters);
      const renderedStates = StateView.renderList(states);

      ApiResponseView.success(
        res,
        renderedStates,
        undefined,
        `Retrieved ${renderedStates.length} approved states and union territories`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async getAllStates(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const filters: StateQueryFilters = {
        region: req.query.region as IndianRegion | undefined,
        search: req.query.search as string | undefined,
        isUnionTerritory:
          req.query.isUnionTerritory !== undefined
            ? req.query.isUnionTerritory === 'true'
            : undefined,
        approvalStatus: (req.query.approvalStatus as ApprovalStatus | 'all' | undefined) || 'all',
        onlyApproved: false
      };

      const states = await StateService.getStates(filters);
      ApiResponseView.success(
        res,
        states,
        undefined,
        `Retrieved ${states.length} states and union territories`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async getPublicStateBySlug(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slug } = req.params;
      const result = await StateService.getStateBySlug(slug, true);

      if (!result) {
        ApiResponseView.notFound(
          res,
          `Approved state or UT '${slug}' was not found.`
        );
        return;
      }

      const renderedState = StateView.renderState(result.state, result.jobs);
      ApiResponseView.success(
        res,
        renderedState,
        undefined,
        `Details and jobs for ${result.state.name}`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async getStateBySlug(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slug } = req.params;
      const result = await StateService.getStateBySlug(slug, false);

      if (!result) {
        ApiResponseView.notFound(
          res,
          `State or Union Territory '${slug}' was not found.`
        );
        return;
      }

      const renderedState = StateView.renderState(result.state, result.jobs);
      ApiResponseView.success(
        res,
        renderedState,
        undefined,
        `Details and jobs for ${result.state.name}`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async createState(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.body?.name) {
        ApiResponseView.badRequest(res, 'State name is required.');
        return;
      }
      const created = await StateService.createState(req.body, req.user?.email || 'admin');
      ApiResponseView.created(res, created, 'State submitted for Admin Approval');
    } catch (error) {
      next(error);
    }
  }

  public static async bulkCreateStates(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const items = Array.isArray(req.body) ? req.body : req.body?.states;
      if (!Array.isArray(items) || items.length === 0) {
        ApiResponseView.badRequest(res, 'Provide a non-empty array of states.');
        return;
      }
      const created = await StateService.bulkCreateStates(items, req.user?.email || 'admin');
      ApiResponseView.created(
        res,
        { count: created.length, states: created },
        `Bulk uploaded ${created.length} states into Pending Approval queue`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async updateState(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slug } = req.params;
      const updated = await StateService.updateState(slug, req.body, req.user?.email || 'admin');
      if (!updated) {
        ApiResponseView.notFound(res, `State '${slug}' not found.`);
        return;
      }
      ApiResponseView.success(
        res,
        updated,
        undefined,
        'State updated and queued for Admin Approval'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async updateStateApproval(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slug } = req.params;
      const { approvalStatus, rejectionReason } = req.body as {
        approvalStatus: ApprovalStatus;
        rejectionReason?: string;
      };
      if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
        ApiResponseView.badRequest(res, 'Invalid approvalStatus.');
        return;
      }
      const updated = await StateService.setApproval(
        slug,
        approvalStatus,
        req.user?.email || 'admin',
        rejectionReason
      );
      if (!updated) {
        ApiResponseView.notFound(res, `State '${slug}' not found.`);
        return;
      }
      ApiResponseView.success(res, updated, undefined, `State marked as ${approvalStatus}`);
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
      const { slugs, approvalStatus, rejectionReason } = req.body as {
        slugs: string[];
        approvalStatus: ApprovalStatus;
        rejectionReason?: string;
      };
      if (!Array.isArray(slugs) || slugs.length === 0) {
        ApiResponseView.badRequest(res, 'slugs array is required.');
        return;
      }
      const count = await StateService.bulkSetApproval(
        slugs,
        approvalStatus,
        req.user?.email || 'admin',
        rejectionReason
      );
      ApiResponseView.success(
        res,
        { updatedCount: count, approvalStatus },
        undefined,
        `${count} states marked as ${approvalStatus}`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async deleteState(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const deleted = await StateService.deleteState(req.params.slug);
      if (!deleted) {
        ApiResponseView.notFound(res, `State '${req.params.slug}' not found.`);
        return;
      }
      ApiResponseView.success(res, { deleted: true }, undefined, 'State deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async getStatistics(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const stats = await StateService.getStatistics(true);
      ApiResponseView.success(res, stats, undefined, 'States directory statistics loaded');
    } catch (error) {
      next(error);
    }
  }
}
