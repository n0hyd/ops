import { Router } from 'express';
import { getHealthController } from '../controllers/healthController.js';

export const healthRouter = Router();

healthRouter.get('/health', getHealthController);
