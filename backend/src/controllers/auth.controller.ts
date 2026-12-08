import { Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponseView } from '../views/api-response.view';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { UserModel } from '../models/user.model';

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

  /** POST /admin/users (super admin) */
  public static async createUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    const { name, email, role, password } = req.body ?? {};
    const err = checkUserInput({ name, email, role, password }, true);
    if (err) return void ApiResponseView.error(res, err, 'VALIDATION_ERROR', 400);
    try {
      const user = await UserModel.create({ name, email, role, password });
      ApiResponseView.success(res, user, undefined, 'User added');
    } catch (e) {
      ApiResponseView.error(res, (e as Error).message, 'USER_ERROR', 400);
    }
  }

  /** PATCH /admin/users/:id (super admin) */
  public static async updateUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    const { name, email, role, password, disabled } = req.body ?? {};
    const err = checkUserInput({ name, email, role, password }, false);
    if (err) return void ApiResponseView.error(res, err, 'VALIDATION_ERROR', 400);
    if (req.params.id === req.user?.id && (disabled === true || (role && role !== 'superadmin')))
      return void ApiResponseView.error(res, 'You cannot disable yourself or remove your own super admin role.', 'USER_ERROR', 400);
    try {
      const user = await UserModel.update(String(req.params.id), {
        name,
        email,
        role,
        password: password || undefined,
        disabled: typeof disabled === 'boolean' ? disabled : undefined
      });
      ApiResponseView.success(res, user, undefined, 'User updated');
    } catch (e) {
      ApiResponseView.error(res, (e as Error).message, 'USER_ERROR', 400);
    }
  }

  /** DELETE /admin/users/:id (super admin) */
  public static async deleteUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    if (req.params.id === req.user?.id) return void ApiResponseView.error(res, 'You cannot delete yourself.', 'USER_ERROR', 400);
    try {
      await UserModel.remove(String(req.params.id));
      ApiResponseView.success(res, { deleted: true }, undefined, 'User deleted');
    } catch (e) {
      ApiResponseView.error(res, (e as Error).message, 'USER_ERROR', 400);
    }
  }
}

const ROLES = ['superadmin', 'admin', 'editor'];

function checkUserInput(
  u: { name?: unknown; email?: unknown; role?: unknown; password?: unknown },
  creating: boolean
): string | null {
  if (creating || u.name !== undefined)
    if (typeof u.name !== 'string' || u.name.trim().length < 2 || u.name.length > 80) return 'Name must be 2 to 80 characters.';
  if (creating || u.email !== undefined)
    if (typeof u.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email.trim()) || u.email.length > 120) return 'Enter a valid email.';
  if (creating || u.role !== undefined) if (!ROLES.includes(String(u.role))) return 'Role must be superadmin, admin or editor.';
  if (creating || (u.password !== undefined && u.password !== ''))
    if (typeof u.password !== 'string' || u.password.length < 10 || u.password.length > 100) return 'Password must be at least 10 characters.';
  return null;
}
