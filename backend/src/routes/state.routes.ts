import { Router } from 'express';
import { StateController } from '../controllers/state.controller';

const router = Router();

// State directory statistics
router.get('/statistics', StateController.getStatistics);

// States listing with search & region filter
router.get('/', StateController.getAllStates);

// Single state details and active recruitments
router.get('/:slug', StateController.getStateBySlug);

export default router;
