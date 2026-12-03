import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller';

const router = Router();

router.post('/', SubscriptionController.subscribe);
router.post('/unsubscribe', SubscriptionController.unsubscribe);
router.get('/', SubscriptionController.getSubscribers);

export default router;
