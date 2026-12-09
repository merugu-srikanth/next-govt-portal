import { Request, Response, NextFunction } from 'express';
import { ApiResponseView } from '../views/api-response.view';
import { IngestService, INGEST_FIELDS, mapRecord } from '../services/ingest.service';
import { JobModel } from '../models/job.model';
import { AutomationModel } from '../models/automation.model';
import { MarketingModel } from '../models/marketing.model';
import { MastersModel } from '../models/masters.model';
import { cleanText } from '../utils/sanitize';
import { ExamUpdateInboxModel } from '../models/exam-update-inbox.model';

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

  /**
   * POST /public/ingest/check: which of these records the portal already has (no changes made).
   * Lets the scraper skip AI work on jobs that are already here.
   */
  public static async checkJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const jobs = req.body?.jobs;
      if (!Array.isArray(jobs) || jobs.length === 0 || jobs.length > 500) {
        ApiResponseView.badRequest(res, 'body.jobs must be an array of 1-500 records.');
        return;
      }
      const source = cleanText(req.body.source, 60) || String(res.locals.ingestKeyName);
      const records = jobs.map((r: Record<string, unknown>) => {
        const rec = r && typeof r === 'object' ? r : {};
        const data = rec.title && rec.organization ? mapRecord(rec) : {};
        const urls = [rec.url, rec.notificationUrl, rec.applyLink, rec.sourceUrl]
          .filter((u): u is string => typeof u === 'string')
          .slice(0, 4);
        return { externalId: cleanText(rec.externalId, 150), data, urls };
      });
      ApiResponseView.success(res, { results: JobModel.checkIngested(source, records) }, undefined, `Checked ${records.length} records`);
    } catch (error) {
      next(error);
    }
  }

  /** POST /public/ingest/updates: admit card, result... found by the scraper. Waits for an admin in the AI updates inbox. */
  public static async ingestUpdates(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updates = req.body?.updates;
      if (!Array.isArray(updates) || updates.length === 0 || updates.length > MAX_BATCH) {
        ApiResponseView.badRequest(res, `body.updates must be an array of 1-${MAX_BATCH} records.`);
        return;
      }
      const source = cleanText(req.body.source, 60) || String(res.locals.ingestKeyName);
      const results = [];
      for (const u of updates) results.push(await ExamUpdateInboxModel.receive(source, u && typeof u === 'object' ? u : {}));
      ApiResponseView.success(res, { results }, undefined, `Processed ${results.length} updates`);
    } catch (error) {
      next(error);
    }
  }

  public static listUpdateInbox(req: Request, res: Response): void {
    const status = ['pending', 'approved', 'rejected'].includes(String(req.query.status)) ? String(req.query.status) : undefined;
    ApiResponseView.success(res, ExamUpdateInboxModel.list(status));
  }

  public static decideUpdate(req: Request, res: Response): void {
    const status = req.body?.status;
    if (status !== 'approved' && status !== 'rejected') {
      ApiResponseView.badRequest(res, 'status must be approved or rejected');
      return;
    }
    const by = (req as Request & { user?: { email?: string } }).user?.email || 'admin';
    const item = ExamUpdateInboxModel.decide(req.params.id, status, by, req.body?.jobId);
    if (!item) {
      ApiResponseView.error(res, 'Suggestion not found', 'NOT_FOUND', 404);
      return;
    }
    ApiResponseView.success(res, item, undefined, status === 'approved' ? 'Approved' : 'Rejected');
  }

  public static removeUpdate(req: Request, res: Response): void {
    if (!ExamUpdateInboxModel.remove(req.params.id)) {
      ApiResponseView.error(res, 'Suggestion not found', 'NOT_FOUND', 404);
      return;
    }
    ApiResponseView.success(res, { id: req.params.id }, undefined, 'Deleted');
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
