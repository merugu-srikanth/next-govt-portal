import { Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponseView } from '../views/api-response.view';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export class AuthController {
  /**
   * POST /admin/login
   * Authenticate admin and return JWT
   */
  public static async login(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);

      ApiResponseView.success(
        res,
        result,
        undefined,
        `Welcome back, ${result.user.name}`
      );
    } catch (error) {
      if (error instanceof Error) {
        ApiResponseView.error(res, error.message, 'AUTH_FAILED', 401);
        return;
      }
      next(error);
    }
  }

  /**
   * POST /admin/logout
   * Logout current admin session
   */
  public static async logout(
    _req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    ApiResponseView.success(
      res,
      { loggedOut: true },
      undefined,
      'Logged out successfully. Please discard client token.'
    );
  }

  /**
   * GET /admin/me
   * Retrieve current authenticated admin profile
   */
  public static async getProfile(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseView.error(res, 'User session not found', 'UNAUTHORIZED', 401);
        return;
      }

      const profile = await AuthService.getUserProfile(req.user.id);
      if (!profile) {
        ApiResponseView.notFound(res, 'Admin user not found');
        return;
      }

      ApiResponseView.success(res, profile, undefined, 'Current admin profile');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/users
   * List all admin team users
   */
  public static async listUsers(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const users = await AuthService.getAllUsers();
      ApiResponseView.success(res, users, undefined, 'Admin users list');
    } catch (error) {
      next(error);
    }
  }
}
