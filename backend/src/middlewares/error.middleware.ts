import { Request, Response, NextFunction } from 'express';
import { ApiResponseView } from '../views/api-response.view';
import { config } from '../config/env.config';

/**
 * 404 Not Found Middleware for unhandled routes
 */
export function notFoundHandler(req: Request, res: Response): void {
  ApiResponseView.notFound(
    res,
    `Route '${req.method} ${req.originalUrl}' does not exist on this server.`
  );
}

/**
 * Global Error Handler Middleware
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  console.error('[Error Middleware Caught]:', err.stack || err.message);

  const statusCode = (err as { status?: number }).status || 500;
  const message = err.message || 'An unexpected internal server error occurred.';
  const details = config.isProduction ? undefined : { stack: err.stack };

  ApiResponseView.error(
    res,
    message,
    'INTERNAL_SERVER_ERROR',
    statusCode,
    details
  );
}
