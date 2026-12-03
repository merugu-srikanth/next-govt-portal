import { Router } from 'express';
import { JobController } from '../../controllers/job.controller';
import { StateController } from '../../controllers/state.controller';
import { ContactController } from '../../controllers/contact.controller';
import { SubscriptionController } from '../../controllers/subscription.controller';
import { HealthController } from '../../controllers/health.controller';

const publicRouter = Router();

// ==========================================
// 1. Public Jobs & Search
// ==========================================
publicRouter.get('/jobs/taxonomies', JobController.getTaxonomies);
publicRouter.get('/categories', JobController.getTaxonomies);
publicRouter.get('/search', JobController.getAllJobs);
publicRouter.get('/jobs', JobController.getAllJobs);
publicRouter.get('/jobs/:slugOrId', JobController.getJobBySlugOrId);

// ==========================================
// 2. States & UTs Directory
// ==========================================
publicRouter.get('/states/statistics', StateController.getStatistics);
publicRouter.get('/states', StateController.getAllStates);
publicRouter.get('/states/:slug', StateController.getStateBySlug);

// ==========================================
// 3. Candidate Feedback / Inquiries
// ==========================================
publicRouter.post('/contact', ContactController.submitInquiry);

// ==========================================
// 4. Daily Job Alert Subscriptions
// ==========================================
publicRouter.post('/subscriptions', SubscriptionController.subscribe);
publicRouter.post('/subscriptions/unsubscribe', SubscriptionController.unsubscribe);

// ==========================================
// 5. System Health
// ==========================================
publicRouter.get('/health', HealthController.getHealth);

export default publicRouter;
