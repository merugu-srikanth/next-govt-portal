import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller';

import { formRateLimit } from '../middlewares/rate-limit.middleware';

const router = Router();

// Listing subscribers is admin-only: see routes/admin
router.post('/', formRateLimit, SubscriptionController.subscribe);
router.post('/unsubscribe', formRateLimit, SubscriptionController.unsubscribe);

export default router;
