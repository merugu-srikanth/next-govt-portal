import { Request, Response, NextFunction } from 'express';
import { ApiResponseView } from '../views/api-response.view';

/**
 * Fixed-window, per-IP rate limiter held in memory (single server instance).
 */
function createRateLimit(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    if (hits.size > 10000) {
      hits.forEach((v, k) => {
        if (v.resetAt <= now) hits.delete(k);
      });
    }

    const key = req.ip || 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      ApiResponseView.error(res, 'Too many attempts. Please try again later.', 'RATE_LIMITED', 429);
      return;
    }
    next();
  };
}

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const loginRateLimit = createRateLimit(10, FIFTEEN_MINUTES);
export const ingestRateLimit = createRateLimit(300, FIFTEEN_MINUTES);
export const formRateLimit = createRateLimit(10, FIFTEEN_MINUTES);
export const aiAssistRateLimit = createRateLimit(60, FIFTEEN_MINUTES);
export const pageViewRateLimit = createRateLimit(300, FIFTEEN_MINUTES);
