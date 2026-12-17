import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { JobModel } from '../models/job.model';
import { StateModel } from '../models/state.model';
import { CmsPageModel } from '../models/cms-page.model';
import { SiteSettingsModel } from '../models/site-settings.model';
import { ApiResponseView } from '../views/api-response.view';
import { JobView } from '../views/job.view';

export class ApprovalsController {
  /**
   * GET /admin/approvals
   * Centralized queue of all pending and rejected items across Jobs, States, Pages, and Site Theme/SEO
   */
  public static async getApprovalsQueue(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const [{ jobs: pendingJobs }, { jobs: rejectedJobs }] = await Promise.all([
        JobModel.find({ approvalStatus: 'pending', limit: 200 }),
        JobModel.find({ approvalStatus: 'rejected', limit: 100 })
      ]);

      const [pendingStates, rejectedStates, pendingPages, rejectedPages, settingsState] =
        await Promise.all([
          StateModel.find({ approvalStatus: 'pending' }),
          StateModel.find({ approvalStatus: 'rejected' }),
          CmsPageModel.findAll('pending'),
          CmsPageModel.findAll('rejected'),
          SiteSettingsModel.getAdminState()
        ]);

      const hasPendingSettings =
        settingsState.approvalStatus === 'pending' && Boolean(settingsState.pending);

      const totalPending =
        pendingJobs.length +
        pendingStates.length +
        pendingPages.length +
        (hasPendingSettings ? 1 : 0);

      ApiResponseView.success(
        res,
        {
          counts: {
            totalPending,
            jobs: pendingJobs.length,
            states: pendingStates.length,
            pages: pendingPages.length,
            settings: hasPendingSettings ? 1 : 0
          },
          pending: {
            jobs: JobView.renderAdminList(pendingJobs),
            states: pendingStates,
            pages: pendingPages,
            settings: hasPendingSettings ? settingsState : null
          },
          rejected: {
            jobs: JobView.renderAdminList(rejectedJobs),
            states: rejectedStates,
            pages: rejectedPages,
            settings: settingsState.approvalStatus === 'rejected' ? settingsState : null
          }
        },
        undefined,
        `Loaded approvals queue (${totalPending} pending)`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/approvals/approve-all
   * Approves all pending items in one click. Scraped jobs are left out: they need to be
   * selected or approved individually.
   */
  public static async approveAllPending(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const adminEmail = req.user?.email || 'admin';
      const [{ jobs: pendingJobs }, pendingStates, pendingPages, settingsState] =
        await Promise.all([
          JobModel.find({ approvalStatus: 'pending', limit: 500 }),
          StateModel.find({ approvalStatus: 'pending' }),
          CmsPageModel.findAll('pending'),
          SiteSettingsModel.getAdminState()
        ]);

      const ownJobs = pendingJobs.filter((j) => j.origin !== 'ai-scraper');
      const aiSkipped = pendingJobs.length - ownJobs.length;
      const jobs = await JobModel.bulkSetApproval(ownJobs.map((j) => j.id), 'approved', adminEmail);
      const jobsApproved = jobs.count;

      const statesApproved =
        pendingStates.length > 0
          ? await StateModel.bulkSetApproval(
              pendingStates.map((s) => s.slug),
              'approved',
              adminEmail
            )
          : 0;

      const pagesApproved =
        pendingPages.length > 0
          ? await CmsPageModel.bulkSetApproval(
              pendingPages.map((p) => p.id),
              'approved',
              adminEmail
            )
          : 0;

      let settingsApproved = false;
      if (settingsState.approvalStatus === 'pending' && settingsState.pending) {
        await SiteSettingsModel.approvePending(adminEmail);
        settingsApproved = true;
      }

      ApiResponseView.success(
        res,
        {
          jobsApproved,
          jobsSkipped: jobs.skipped,
          aiSkipped,
          statesApproved,
          pagesApproved,
          settingsApproved
        },
        undefined,
        [
          'Pending items approved and published',
          jobs.skipped.length ? `${jobs.skipped.length} job(s) skipped for missing details` : '',
          aiSkipped ? `${aiSkipped} AI job(s) left for individual review` : ''
        ].filter(Boolean).join('. ')
      );
    } catch (error) {
      next(error);
    }
  }
}
