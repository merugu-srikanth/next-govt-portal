import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { JobModel } from '../models/job.model';
import { StateModel } from '../models/state.model';
import { ContactModel } from '../models/contact.model';
import { SubscriptionModel } from '../models/subscription.model';
import { CmsPageModel } from '../models/cms-page.model';
import { SiteSettingsModel } from '../models/site-settings.model';
import { ApiResponseView } from '../views/api-response.view';
import { JobView } from '../views/job.view';

export class AdminDashboardController {
  public static async getDashboardStats(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { jobs } = await JobModel.find({ limit: 500 });
      const taxonomies = await JobModel.getTaxonomies(false);
      const statesStats = await StateModel.getStatistics(false);
      const inquiries = await ContactModel.find();
      const subscribers = await SubscriptionModel.find();
      const pendingPages = await CmsPageModel.findAll('pending');
      const settingsState = await SiteSettingsModel.getAdminState();

      const approvedJobs = jobs.filter((j) => j.approvalStatus === 'approved');
      const pendingJobs = jobs.filter((j) => j.approvalStatus === 'pending');
      const openJobs = approvedJobs.filter((j) => j.status === 'Open').length;
      const upcomingJobs = approvedJobs.filter((j) => j.status === 'Upcoming').length;
      const draftJobs = jobs.filter((j) => j.approvalStatus === 'draft').length;
      const aiPending = pendingJobs.filter((j) => j.origin === 'ai-scraper').length;
      const incomingUpdates = jobs.filter((j) => j.ingest?.incomingUpdate).length;
      const expiredLive = approvedJobs.filter((j) => j.status === 'Closed').length;
      const pendingInquiries = inquiries.filter((i) => !i.isResolved).length;

      const pendingSettingsCount =
        settingsState.approvalStatus === 'pending' && settingsState.pending ? 1 : 0;

      const totalPendingApprovals =
        pendingJobs.length +
        (statesStats.pendingApprovalCount || 0) +
        pendingPages.length +
        pendingSettingsCount;

      const dashboardData = {
        summary: {
          totalJobs: jobs.length,
          approvedJobs: approvedJobs.length,
          pendingJobs: pendingJobs.length,
          draftJobs,
          aiPending,
          incomingUpdates,
          expiredLive,
          totalPendingApprovals,
          totalVacancies: taxonomies.totalVacancies,
          openJobs,
          upcomingJobs,
          totalStates: statesStats.totalEntities,
          totalInquiries: inquiries.length,
          pendingInquiries,
          totalSubscribers: subscribers.length
        },
        recentJobs: JobView.renderList(jobs.slice(0, 6)),
        recentInquiries: inquiries.slice(0, 5),
        departments: taxonomies.departments,
        qualifications: taxonomies.qualifications,
        system: {
          uptimeSeconds: Math.floor(process.uptime()),
          nodeVersion: process.version,
          serverTime: new Date().toISOString()
        }
      };

      ApiResponseView.success(
        res,
        dashboardData,
        undefined,
        'Admin dashboard statistics loaded successfully'
      );
    } catch (error) {
      next(error);
    }
  }
}
