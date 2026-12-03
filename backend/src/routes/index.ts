import { Router } from 'express';
import jobRoutes from './job.routes';
import stateRoutes from './state.routes';
import contactRoutes from './contact.routes';
import subscriptionRoutes from './subscription.routes';
import healthRoutes from './health.routes';

const rootRouter = Router();

// Mount API sub-routes
rootRouter.use('/jobs', jobRoutes);
rootRouter.use('/states', stateRoutes);
rootRouter.use('/contact', contactRoutes);
rootRouter.use('/subscriptions', subscriptionRoutes);
rootRouter.use('/health', healthRoutes);

export default rootRouter;
