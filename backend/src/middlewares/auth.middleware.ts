import { Request, Response, NextFunction } from 'express';
import { AuthService, TokenPayload } from '../services/auth.service';
import { ApiResponseView } from '../views/api-response.view';
import { UserModel } from '../models/user.model';

// Extend Express Request to include authenticated user
export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

/**
 * Middleware to require and verify JWT Bearer Token for Admin routes
 */
export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ApiResponseView.error(
      res,
      'Access denied. Missing or malformed Bearer authorization token.',
      'UNAUTHORIZED',
      401
    );
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = AuthService.verifyToken(token);
    // Deleted or disabled users are logged out at once; role changes apply at once
    const current = UserModel.currentRole(decoded.id);
    if (!current) {
      ApiResponseView.error(res, 'This admin account was removed or disabled.', 'UNAUTHORIZED', 401);
      return;
    }
    req.user = { ...decoded, role: current };
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid token.';
    ApiResponseView.error(res, message, 'UNAUTHORIZED', 401);
  }
}

/**
 * Allow only the listed roles. Must run after requireAdminAuth.
 */
export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      ApiResponseView.error(res, 'Your role is not allowed to perform this action.', 'FORBIDDEN', 403);
      return;
    }
    next();
  };
}
