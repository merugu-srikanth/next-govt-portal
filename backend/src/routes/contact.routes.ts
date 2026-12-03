import { Router } from 'express';
import { ContactController } from '../controllers/contact.controller';

const router = Router();

router.post('/', ContactController.submitInquiry);
router.get('/', ContactController.getInquiries);
router.patch('/:id/resolve', ContactController.resolveInquiry);

export default router;
