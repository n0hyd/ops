import type { Request, Response } from 'express';

export function getHealthController(_req: Request, res: Response) {
  res.json({
    status: 'ok',
    service: 'district-operations-dashboard-server',
    environment: process.env.NODE_ENV ?? 'development',
    timestamp: new Date().toISOString(),
  });
}
