import { Router } from 'express';
import { getDashboardSummaryController } from '../controllers/dashboardController.js';

export const dashboardRouter = Router();

dashboardRouter.get('/summary', getDashboardSummaryController);
