import type { Request, Response } from 'express';
import { getDashboardSummary } from '../services/dashboardService.js';

export async function getDashboardSummaryController(_req: Request, res: Response) {
  res.json(await getDashboardSummary());
}
