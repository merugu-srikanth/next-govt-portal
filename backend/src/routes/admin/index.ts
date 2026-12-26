import { Router } from 'express';
import { PushController } from '../../controllers/push.controller';
import { AuthController } from '../../controllers/auth.controller';
import { AdminDashboardController } from '../../controllers/admin-dashboard.controller';
import { JobReportController } from '../../controllers/job-report.controller';
import { JobController } from '../../controllers/job.controller';
import { StateController } from '../../controllers/state.controller';
import { CmsPageController } from '../../controllers/cms-page.controller';
import { SiteSettingsController } from '../../controllers/site-settings.controller';
import { ApprovalsController } from '../../controllers/approvals.controller';
import { ContactController } from '../../controllers/contact.controller';
import { FeedbackController } from '../../controllers/feedback.controller';
import { PageViewController } from '../../controllers/page-view.controller';
import { SubscriptionController } from '../../controllers/subscription.controller';
import { IntegrationController } from '../../controllers/integration.controller';
import { requireAdminAuth, requireRole } from '../../middlewares/auth.middleware';
import { aiAssistRateLimit, loginRateLimit } from '../../middlewares/rate-limit.middleware';
import { AiAssistController } from '../../controllers/ai-assist.controller';
import { AdminUiController } from '../../controllers/admin-ui.controller';

const adminRouter = Router();
const superOnly = requireRole('superadmin');
const reviewers = requireRole('superadmin', 'admin');

// ==========================================
// 1. Authentication (Login is public)
// ==========================================
adminRouter.post('/login', loginRateLimit, AuthController.login);

// All subsequent routes require JWT Bearer Authentication
adminRouter.use(requireAdminAuth);

adminRouter.post('/logout', AuthController.logout);
adminRouter.get('/me', AuthController.getProfile);
// Admin sidebar name (admin panel only, never public)
adminRouter.get('/ui', AdminUiController.get);
adminRouter.put('/ui', superOnly, AdminUiController.update);
adminRouter.get('/users', superOnly, AuthController.listUsers);
adminRouter.post('/users', superOnly, AuthController.createUser);
adminRouter.patch('/users/:id', superOnly, AuthController.updateUser);
adminRouter.delete('/users/:id', superOnly, AuthController.deleteUser);

// ==========================================
// 2. Admin Dashboard & Unified Approvals Queue
// ==========================================
adminRouter.get('/counts', AdminDashboardController.getCounts);
adminRouter.get('/dashboard', AdminDashboardController.getDashboardStats);
adminRouter.get('/approvals', ApprovalsController.getApprovalsQueue);
adminRouter.post('/approvals/approve-all', superOnly, ApprovalsController.approveAllPending);

// ==========================================
// 3. Job Notifications Management (Single, Bulk, Approval)
// ==========================================
adminRouter.get('/jobs/taxonomies', JobController.getTaxonomies);
adminRouter.get('/jobs', JobController.getAllJobs);
adminRouter.get('/jobs/vacancy-counts', JobController.getVacancyCounts);
adminRouter.get('/jobs/seo-counts', JobController.getSeoCounts);
adminRouter.get('/jobs/updates', JobController.getUpdateJobs);
adminRouter.get('/jobs/report', JobReportController.getReport);
adminRouter.get('/jobs/:slugOrId', JobController.getJobBySlugOrId);
adminRouter.post('/jobs/bulk', JobController.bulkCreateJobs);
adminRouter.post('/jobs/bulk-approval', reviewers, JobController.bulkUpdateApproval);
adminRouter.post('/jobs/bulk-delete', superOnly, JobController.bulkDeleteJobs);
adminRouter.post('/jobs', JobController.createJob);
adminRouter.post('/jobs/:id/submit', JobController.submitJob);
adminRouter.post('/jobs/:id/incoming', reviewers, JobController.resolveIncoming);
adminRouter.put('/jobs/:id', JobController.updateJob);
adminRouter.patch('/jobs/:id/approval', reviewers, JobController.updateJobApproval);
adminRouter.delete('/jobs/:id', superOnly, JobController.deleteJob);

// Admit cards, results... found by the AI scraper, waiting for review
adminRouter.get('/exam-update-inbox', IntegrationController.listUpdateInbox);
adminRouter.patch('/exam-update-inbox/:id', reviewers, IntegrationController.decideUpdate);
adminRouter.delete('/exam-update-inbox/:id', superOnly, IntegrationController.removeUpdate);

// AI writing assistant for editor fields (suggestions only; the job changes when the admin saves)
adminRouter.get('/ai/status', AiAssistController.status);
adminRouter.post('/ai/assist', aiAssistRateLimit, AiAssistController.assist);
adminRouter.get('/ai/revisions', AiAssistController.list);
adminRouter.post('/ai/revisions', AiAssistController.record);
adminRouter.patch('/ai/revisions/:id', AiAssistController.setStatus);
adminRouter.post('/ai/revisions/:id/restore', AiAssistController.restore);

// ==========================================
// 4. States & UTs Directory Management (Single, Bulk, Approval)
// ==========================================
adminRouter.get('/states', StateController.getAllStates);
adminRouter.get('/states/:slug', StateController.getStateBySlug);
adminRouter.post('/states/bulk', StateController.bulkCreateStates);
adminRouter.post('/states/bulk-approval', reviewers, StateController.bulkUpdateApproval);
adminRouter.post('/states', StateController.createState);
adminRouter.put('/states/:slug', StateController.updateState);
adminRouter.patch('/states/:slug/approval', reviewers, StateController.updateStateApproval);
adminRouter.delete('/states/:slug', superOnly, StateController.deleteState);

// ==========================================
// 5. CMS Pages, Editorial Guides & Page SEO
// ==========================================
adminRouter.get('/pages', CmsPageController.getAllPages);
adminRouter.get('/pages/:slug', CmsPageController.getPageBySlug);
adminRouter.post('/pages/bulk', CmsPageController.bulkCreatePages);
adminRouter.post('/pages/bulk-approval', reviewers, CmsPageController.bulkUpdateApproval);
adminRouter.put('/pages/:slug', CmsPageController.upsertPageDraft);
adminRouter.patch('/pages/:idOrSlug/approval', reviewers, CmsPageController.updatePageApproval);
adminRouter.delete('/pages/:idOrSlug', superOnly, CmsPageController.deletePage);

// ==========================================
// 6. Website Branding, Theme Colors, Logo, Favicon, Navigation & Global SEO
// ==========================================
adminRouter.get('/settings', SiteSettingsController.getAdminSettings);
adminRouter.put('/settings/draft', superOnly, SiteSettingsController.saveDraft);
adminRouter.post('/settings/approve', superOnly, SiteSettingsController.approvePending);
adminRouter.post('/settings/reject', superOnly, SiteSettingsController.rejectPending);
adminRouter.post('/settings/discard', superOnly, SiteSettingsController.discardDraft);
adminRouter.post('/upload', superOnly, SiteSettingsController.uploadAsset);

// ==========================================
// 7. Candidate Feedback & Inquiries
// ==========================================
adminRouter.get('/contact', ContactController.getInquiries);
adminRouter.patch('/contact/:id/resolve', ContactController.resolveInquiry);
adminRouter.get('/feedback', FeedbackController.list);
adminRouter.get('/page-views', PageViewController.report);
adminRouter.patch('/feedback/:id', FeedbackController.setStatus);
adminRouter.delete('/feedback/:id', FeedbackController.remove);

// ==========================================
// 8. Job Alert Subscribers
// ==========================================
adminRouter.get('/subscriptions', superOnly, SubscriptionController.getSubscribers);
adminRouter.post('/alerts/preview', PushController.preview);
adminRouter.post('/alerts/send', PushController.send);

// ==========================================
// 9. AI Source Automation, Marketing & Categories
// ==========================================
adminRouter.get('/automation', superOnly, IntegrationController.getAutomation);
adminRouter.post('/automation/keys', superOnly, IntegrationController.createKey);
adminRouter.delete('/automation/keys/:id', superOnly, IntegrationController.revokeKey);
adminRouter.get('/marketing', IntegrationController.getMarketing);
adminRouter.put('/marketing', superOnly, IntegrationController.saveMarketing);
adminRouter.get('/masters', IntegrationController.getMasters);
adminRouter.put('/masters', superOnly, IntegrationController.saveMasters);

export default adminRouter;
