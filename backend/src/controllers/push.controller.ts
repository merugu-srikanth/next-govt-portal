import { Request, Response, NextFunction } from 'express';
import { PushService, publicPushConfig } from '../services/push.service';
import { ApiResponseView } from '../views/api-response.view';

function jobIdsFrom(req: Request): string[] | null {
  const ids = (req.body || {}).jobIds;
  if (!Array.isArray(ids) || !ids.length) return null;
  return ids.filter((x: unknown): x is string => typeof x === 'string' && x.length < 200).slice(0, 200);
}

export class PushController {
  /** GET /public/push-config: what the website needs to turn on browser notifications. */
  public static async config(_req: Request, res: Response): Promise<void> {
    res.setHeader('Cache-Control', 'public, max-age=300');
    ApiResponseView.success(res, await publicPushConfig());
  }

  /** POST /admin/alerts/preview { jobIds } */
  public static async preview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ids = jobIdsFrom(req);
      if (!ids) { ApiResponseView.badRequest(res, 'Select at least one job.'); return; }
      ApiResponseView.success(res, await PushService.preview(ids));
    } catch (err) {
      next(err);
    }
  }

  /** POST /admin/alerts/send { jobIds }: sends one batch; call again while `remaining` > 0. */
  public static async send(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ids = jobIdsFrom(req);
      if (!ids) { ApiResponseView.badRequest(res, 'Select at least one job.'); return; }
      const user = (req as Request & { user?: { email?: string } }).user;
      ApiResponseView.success(res, await PushService.send(ids, user?.email));
    } catch (err) {
      if (err instanceof Error && /not set up|sign-in failed/i.test(err.message)) {
        { ApiResponseView.badRequest(res, err.message); return; }
      }
      next(err);
    }
  }
}
