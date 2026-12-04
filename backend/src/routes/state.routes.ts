import { Router } from 'express';
import { StateController } from '../controllers/state.controller';

const router = Router();

router.get('/statistics', StateController.getStatistics);
router.get('/', StateController.getPublicStates);
router.get('/:slug', StateController.getPublicStateBySlug);

export default router;
