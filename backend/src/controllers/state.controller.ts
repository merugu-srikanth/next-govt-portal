import { Request, Response, NextFunction } from 'express';
import { StateService } from '../services/state.service';
import { ApiResponseView } from '../views/api-response.view';
import { StateView } from '../views/state.view';
import { IndianRegion, StateQueryFilters } from '../types/state.types';

export class StateController {
  /**
   * GET /api/v1/states
   * Retrieve list of all 28 states & 8 UTs with region and search filters
   */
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
            : undefined
      };

      const states = await StateService.getStates(filters);
      const renderedStates = StateView.renderList(states);

      ApiResponseView.success(
        res,
        renderedStates,
        undefined,
        `Retrieved ${renderedStates.length} states and union territories`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/states/:slug
   * Retrieve detailed information and active jobs for a specific state
   */
  public static async getStateBySlug(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slug } = req.params;
      const result = await StateService.getStateBySlug(slug);

      if (!result) {
        ApiResponseView.notFound(
          res,
          `State or Union Territory with identifier '${slug}' was not found.`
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

  /**
   * GET /api/v1/states/statistics
   * Get aggregated counts and statistics
   */
  public static async getStatistics(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const stats = await StateService.getStatistics();
      ApiResponseView.success(
        res,
        stats,
        undefined,
        'States directory statistics loaded'
      );
    } catch (error) {
      next(error);
    }
  }
}
