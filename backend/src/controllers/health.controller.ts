import { Request, Response } from 'express';
import { ApiResponseView } from '../views/api-response.view';
import { config } from '../config/env.config';

export class HealthController {
  public static getHealth(_req: Request, res: Response): void {
    const healthData = {
      status: 'healthy',
      service: 'BharatRojgar Job Portal Backend',
      version: '1.0.0',
      uptimeSeconds: Math.floor(process.uptime()),
      environment: config.nodeEnv,
      nodeVersion: process.version,
      memoryUsage: process.memoryUsage(),
      apiDocumentation: {
        basePrefix: config.apiPrefix,
        endpoints: [
          'GET /api/v1/jobs',
          'GET /api/v1/jobs/:slugOrId',
          'GET /api/v1/jobs/taxonomies',
          'POST /api/v1/jobs',
          'PUT /api/v1/jobs/:id',
          'DELETE /api/v1/jobs/:id',
          'GET /api/v1/states',
          'GET /api/v1/states/:slug',
          'GET /api/v1/states/statistics',
          'POST /api/v1/contact',
          'GET /api/v1/contact',
          'POST /api/v1/subscriptions',
          'GET /api/v1/subscriptions',
          'GET /api/v1/health'
        ]
      }
    };

    ApiResponseView.success(res, healthData, undefined, 'Server is running normally');
  }
}
