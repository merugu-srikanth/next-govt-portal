import { Router } from 'express';
import { ContactController } from '../controllers/contact.controller';

import { formRateLimit } from '../middlewares/rate-limit.middleware';

const router = Router();

// Reading and resolving inquiries is admin-only: see routes/admin
router.post('/', formRateLimit, ContactController.submitInquiry);

export default router;
