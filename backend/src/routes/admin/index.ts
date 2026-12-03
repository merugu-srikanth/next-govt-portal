import { Router } from 'express';
import { AuthController } from '../../controllers/auth.controller';
import { AdminDashboardController } from '../../controllers/admin-dashboard.controller';
import { JobController } from '../../controllers/job.controller';
import { ContactController } from '../../controllers/contact.controller';
import { SubscriptionController } from '../../controllers/subscription.controller';
import { requireAdminAuth } from '../../middlewares/auth.middleware';

const adminRouter = Router();

// ==========================================
// 1. Authentication (Login is public)
// ==========================================
adminRouter.post('/login', AuthController.login);

// All subsequent routes require JWT Bearer Authentication
adminRouter.use(requireAdminAuth);

adminRouter.post('/logout', AuthController.logout);
adminRouter.get('/me', AuthController.getProfile);
adminRouter.get('/users', AuthController.listUsers);

// ==========================================
// 2. Admin Dashboard Metrics
// ==========================================
adminRouter.get('/dashboard', AdminDashboardController.getDashboardStats);

// ==========================================
// 3. Job Notifications Management (CRUD)
// ==========================================
adminRouter.get('/jobs', JobController.getAllJobs);
adminRouter.get('/jobs/:slugOrId', JobController.getJobBySlugOrId);
adminRouter.post('/jobs', JobController.createJob);
adminRouter.put('/jobs/:id', JobController.updateJob);
adminRouter.delete('/jobs/:id', JobController.deleteJob);

// ==========================================
// 4. Candidate Feedback & Inquiries
// ==========================================
adminRouter.get('/contact', ContactController.getInquiries);
adminRouter.patch('/contact/:id/resolve', ContactController.resolveInquiry);

// ==========================================
// 5. Job Alert Subscribers
// ==========================================
adminRouter.get('/subscriptions', SubscriptionController.getSubscribers);

export default adminRouter;
