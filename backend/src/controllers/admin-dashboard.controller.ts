import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { JobModel } from '../models/job.model';
import { StateModel } from '../models/state.model';
import { ContactModel } from '../models/contact.model';
import { SubscriptionModel } from '../models/subscription.model';
import { ApiResponseView } from '../views/api-response.view';
import { JobView } from '../views/job.view';

export class AdminDashboardController {
  /**
   * GET /admin/dashboard
   * Aggregate high-level management statistics for the admin dashboard
   */
  public static async getDashboardStats(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { jobs } = await JobModel.find({ limit: 100 });
      const taxonomies = await JobModel.getTaxonomies();
      const statesStats = await StateModel.getStatistics();
      const inquiries = await ContactModel.find();
      const subscribers = await SubscriptionModel.find();

      const openJobs = jobs.filter((j) => j.status === 'Open').length;
      const upcomingJobs = jobs.filter((j) => j.status === 'Upcoming').length;
      const pendingInquiries = inquiries.filter((i) => !i.isResolved).length;

      const recentJobs = jobs.slice(0, 5);
      const recentInquiries = inquiries.slice(0, 5);

      const dashboardData = {
        summary: {
          totalJobs: taxonomies.totalJobs,
          totalVacancies: taxonomies.totalVacancies,
          openJobs,
          upcomingJobs,
          totalStates: statesStats.totalEntities,
          totalInquiries: inquiries.length,
          pendingInquiries,
          totalSubscribers: subscribers.length
        },
        recentJobs: JobView.renderList(recentJobs),
        recentInquiries,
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
