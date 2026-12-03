import { Router } from 'express';
import { JobController } from '../controllers/job.controller';

const router = Router();

// Taxonomy statistics (must be declared before :slugOrId to avoid collision)
router.get('/taxonomies', JobController.getTaxonomies);

// Jobs listing with filters & pagination
router.get('/', JobController.getAllJobs);

// Single job details
router.get('/:slugOrId', JobController.getJobBySlugOrId);

// Administrative CRUD operations
router.post('/', JobController.createJob);
router.put('/:id', JobController.updateJob);
router.delete('/:id', JobController.deleteJob);

export default router;
