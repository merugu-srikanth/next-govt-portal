import { Router } from 'express';
import { JobController } from '../controllers/job.controller';

const router = Router();

router.get('/taxonomies', JobController.getPublicTaxonomies);
router.get('/', JobController.getPublicJobs);
router.get('/:slugOrId', JobController.getPublicJobBySlugOrId);

export default router;
