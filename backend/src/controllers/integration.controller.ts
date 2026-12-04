import { Request, Response, NextFunction } from 'express';
import { ApiResponseView } from '../views/api-response.view';
import { IngestService, INGEST_FIELDS } from '../services/ingest.service';
import { AutomationModel } from '../models/automation.model';
import { MarketingModel } from '../models/marketing.model';
import { MastersModel } from '../models/masters.model';
import { cleanText } from '../utils/sanitize';

const MAX_BATCH = 100;

export function requireIngestKey(req: Request, res: Response, next: NextFunction): void {
  const key = req.header('x-api-key') || '';
  const name = key ? AutomationModel.verifyKey(key) : null;
  if (!name) {
    ApiResponseView.error(res, 'A valid X-API-Key header is required.', 'UNAUTHORIZED', 401);
    return;
  }
  res.locals.ingestKeyName = name;
  next();
}

export class IntegrationController {
  public static ingestSchema(_req: Request, res: Response): void {
    ApiResponseView.success(res, {
      endpoint: 'POST /public/ingest/jobs',
      auth: 'X-API-Key header',
      body: '{ source: string, jobs: Record[] }',
      maxBatch: MAX_BATCH,
      fields: INGEST_FIELDS,
      masters: MastersModel.get()
    });
  }

  public static async ingestJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const jobs = req.body?.jobs;
      if (!Array.isArray(jobs) || jobs.length === 0 || jobs.length > MAX_BATCH) {
        ApiResponseView.badRequest(res, `body.jobs must be an array of 1-${MAX_BATCH} records.`);
        return;
      }
      const source = cleanText(req.body.source, 60) || String(res.locals.ingestKeyName);
      const results = await IngestService.ingest(source, jobs);
      ApiResponseView.success(res, { results }, undefined, `Processed ${results.length} records`);
    } catch (error) {
      next(error);
    }
  }

  public static getAutomation(_req: Request, res: Response): void {
    ApiResponseView.success(res, AutomationModel.view());
  }

  public static createKey(req: Request, res: Response): void {
    ApiResponseView.created(res, AutomationModel.createKey(req.body?.name), 'API key created. Copy it now.');
  }

  public static revokeKey(req: Request, res: Response): void {
    ApiResponseView.success(res, AutomationModel.revokeKey(req.params.id), undefined, 'API key revoked');
  }

  public static getMarketing(_req: Request, res: Response): void {
    ApiResponseView.success(res, MarketingModel.get());
  }

  public static saveMarketing(req: Request, res: Response): void {
    try {
      ApiResponseView.success(res, MarketingModel.save(req.body || {}), undefined, 'Marketing settings are live');
    } catch (error) {
      ApiResponseView.badRequest(res, error instanceof Error ? error.message : 'Invalid settings');
    }
  }

  public static getMasters(_req: Request, res: Response): void {
    ApiResponseView.success(res, MastersModel.get());
  }

  public static saveMasters(req: Request, res: Response): void {
    ApiResponseView.success(res, MastersModel.save(req.body || {}), undefined, 'Categories saved');
  }
}
