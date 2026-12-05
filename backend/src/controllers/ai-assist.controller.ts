import { Response, NextFunction } from 'express';
import { ApiResponseView } from '../views/api-response.view';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { AiAssistService, AiUnavailableError, AssistAction, ContentKind, MAX_CONTENT } from '../services/ai-assist.service';
import { AiRevisionModel, RevisionStatus } from '../models/ai-revision.model';
import { cleanHtml, cleanText } from '../utils/sanitize';

const ACTIONS: AssistAction[] = ['humanize', 'improve', 'explain'];
const KINDS: ContentKind[] = ['text', 'lines', 'html'];
const STATUSES: RevisionStatus[] = ['applied', 'rejected'];
/** Job fields the editor offers AI help for. */
const FIELD = /^[a-zA-Z][\w.]{0,60}$/;

const jobIdOf = (v: unknown) => {
  const id = cleanText(v, 80);
  return /^[\w-]{1,80}$/.test(id) ? id : 'new';
};

export class AiAssistController {
  public static status(_req: AuthenticatedRequest, res: Response): void {
    ApiResponseView.success(res, AiAssistService.status());
  }

  public static async assist(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { action, kind, field, content } = req.body || {};
      if (!ACTIONS.includes(action) || !KINDS.includes(kind) || typeof field !== 'string' || !FIELD.test(field)) {
        ApiResponseView.badRequest(res, 'action, kind and field are required.');
        return;
      }
      if (typeof content !== 'string' || !content.replace(/<[^>]*>|&nbsp;/g, '').trim()) {
        ApiResponseView.badRequest(res, 'The field is empty.');
        return;
      }
      if (content.length > MAX_CONTENT) {
        ApiResponseView.badRequest(res, `The field is too long for AI help (over ${MAX_CONTENT} characters).`);
        return;
      }
      const original = kind === 'html' ? cleanHtml(content) : content;
      const result = await AiAssistService.run(action, kind, field, original);

      let revisionId: string | undefined;
      if (result.revised !== undefined) {
        revisionId = AiRevisionModel.create({
          jobId: jobIdOf(req.body.jobId),
          field,
          action,
          engine: result.engine,
          original,
          revised: result.revised,
          status: 'proposed',
          by: req.user?.email || 'unknown'
        }).id;
      }
      ApiResponseView.success(res, { ...result, original, revisionId });
    } catch (err) {
      if (err instanceof AiUnavailableError) {
        ApiResponseView.error(res, err.message, 'AI_UNAVAILABLE', 503);
        return;
      }
      if (err instanceof Error && /AI provider|Clever|empty result|aborted|timeout/i.test(err.message)) {
        ApiResponseView.error(res, err.message, 'AI_FAILED', 502);
        return;
      }
      next(err);
    }
  }

  /** Saves a result the admin brought back from the Clever widget, so it is reviewed and kept like any other. */
  public static record(req: AuthenticatedRequest, res: Response): void {
    const { field, kind, original, revised } = req.body || {};
    if (typeof field !== 'string' || !FIELD.test(field) || !KINDS.includes(kind) || typeof original !== 'string' || typeof revised !== 'string') {
      ApiResponseView.badRequest(res, 'field, kind, original and revised are required.');
      return;
    }
    const clean = (v: string) => (kind === 'html' ? cleanHtml(v) : v.slice(0, MAX_CONTENT));
    if (!clean(revised).replace(/<[^>]*>/g, '').trim()) {
      ApiResponseView.badRequest(res, 'The humanized text is empty.');
      return;
    }
    const entry = AiRevisionModel.create({
      jobId: jobIdOf(req.body.jobId),
      field,
      action: 'humanize',
      engine: 'clever-widget',
      original: clean(original),
      revised: clean(revised),
      status: 'proposed',
      by: req.user?.email || 'unknown'
    });
    ApiResponseView.success(res, entry);
  }

  public static list(req: AuthenticatedRequest, res: Response): void {
    const field = typeof req.query.field === 'string' && FIELD.test(req.query.field) ? req.query.field : undefined;
    ApiResponseView.success(res, AiRevisionModel.list(jobIdOf(req.query.jobId), field));
  }

  public static setStatus(req: AuthenticatedRequest, res: Response): void {
    const status = req.body?.status;
    if (!STATUSES.includes(status)) {
      ApiResponseView.badRequest(res, 'status must be applied or rejected.');
      return;
    }
    const updated = AiRevisionModel.setStatus(String(req.params.id), status);
    if (!updated) {
      ApiResponseView.notFound(res, 'Revision not found.');
      return;
    }
    ApiResponseView.success(res, updated);
  }

  /** Records that an admin put an older version back into a field. Nothing earlier is deleted. */
  public static restore(req: AuthenticatedRequest, res: Response): void {
    const source = AiRevisionModel.find(String(req.params.id));
    if (!source) {
      ApiResponseView.notFound(res, 'Revision not found.');
      return;
    }
    const which = req.body?.version === 'original' ? 'original' : 'revised';
    const current = typeof req.body?.current === 'string' ? req.body.current.slice(0, MAX_CONTENT) : '';
    const entry = AiRevisionModel.create({
      jobId: source.jobId,
      field: source.field,
      action: 'restore',
      engine: `restore:${which}`,
      original: current,
      revised: source[which],
      status: 'restored',
      by: req.user?.email || 'unknown'
    });
    ApiResponseView.success(res, entry);
  }
}
