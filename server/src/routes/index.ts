import { Router } from 'express';
import { dashboardRouter } from './dashboardRoutes.js';
import { healthRouter } from './healthRoutes.js';

export const apiRouter = Router();

apiRouter.use('/', healthRouter);
apiRouter.use('/dashboard', dashboardRouter);
