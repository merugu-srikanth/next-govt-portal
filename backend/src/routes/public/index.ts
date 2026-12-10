import { Router } from 'express';
import { JsonStore } from '../../utils/json-store';
import { JobController } from '../../controllers/job.controller';
import { StateController } from '../../controllers/state.controller';
import { ContactController } from '../../controllers/contact.controller';
import { FeedbackController } from '../../controllers/feedback.controller';
import { PageViewController } from '../../controllers/page-view.controller';
import { SubscriptionController } from '../../controllers/subscription.controller';
import { HealthController } from '../../controllers/health.controller';
import { SiteSettingsController } from '../../controllers/site-settings.controller';
import { CmsPageController } from '../../controllers/cms-page.controller';
import { PushController } from '../../controllers/push.controller';

import { IntegrationController, requireIngestKey } from '../../controllers/integration.controller';
import { formRateLimit, ingestRateLimit, pageViewRateLimit } from '../../middlewares/rate-limit.middleware';

const publicRouter = Router();

// ==========================================
// 1. Public Jobs & Search (Strictly Approved Only)
// ==========================================
publicRouter.get('/jobs/taxonomies', JobController.getPublicTaxonomies);
publicRouter.get('/categories', JobController.getPublicTaxonomies);
publicRouter.get('/search', JobController.getPublicJobs);
publicRouter.get('/jobs', JobController.getPublicJobs);
publicRouter.get('/jobs/trending', JobController.getTrendingJobs);
publicRouter.get('/jobs/:slugOrId', JobController.getPublicJobBySlugOrId);

// ==========================================
// 2. States & UTs Directory (Strictly Approved Only)
// ==========================================
publicRouter.get('/states/statistics', StateController.getStatistics);
publicRouter.get('/states', StateController.getPublicStates);
publicRouter.get('/states/:slug', StateController.getPublicStateBySlug);

// ==========================================
// 3. Site Settings, Theme Colors, Logo, Favicon & Global SEO (Approved/Published Only)
// ==========================================
publicRouter.get('/settings', SiteSettingsController.getPublicSettings);

// ==========================================
// 4. Dynamic CMS Pages & Editorial Guides (Approved/Published Only)
// ==========================================
publicRouter.get('/pages', CmsPageController.getPublicPages);
publicRouter.get('/pages/:slug', CmsPageController.getPublicPageBySlug);

// ==========================================
// 5. Candidate Feedback / Inquiries
// ==========================================
publicRouter.post('/contact', formRateLimit, ContactController.submitInquiry);
publicRouter.post('/feedback', formRateLimit, FeedbackController.submit);
publicRouter.post('/pageview', pageViewRateLimit, PageViewController.record);

// ==========================================
// 6. Daily Job Alert Subscriptions
// ==========================================
publicRouter.get('/push-config', PushController.config);
publicRouter.post('/subscriptions', formRateLimit, SubscriptionController.subscribe);
publicRouter.post('/subscriptions/unsubscribe', formRateLimit, SubscriptionController.unsubscribe);

// ==========================================
// 7. System Health
// ==========================================
publicRouter.get('/health', HealthController.getHealth);
// Tiny check the website uses to know when its cached pages are out of date.
publicRouter.get('/content-version', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({ success: true, data: { v: JsonStore.getContentVersion() } });
});

// ==========================================
// 8. Marketing, Categories & Data Ingestion (API key)
// ==========================================
publicRouter.get('/marketing', IntegrationController.getMarketing);
publicRouter.get('/masters', IntegrationController.getMasters);
publicRouter.get('/ingest/schema', IntegrationController.ingestSchema);
publicRouter.post('/ingest/check', ingestRateLimit, requireIngestKey, IntegrationController.checkJobs);
publicRouter.post('/ingest/jobs', ingestRateLimit, requireIngestKey, IntegrationController.ingestJobs);
publicRouter.post('/ingest/updates', ingestRateLimit, requireIngestKey, IntegrationController.ingestUpdates);

export default publicRouter;
