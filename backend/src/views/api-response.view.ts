import { Response } from 'express';
import { ApiResponse, PaginationMeta } from '../types/common.types';

export class ApiResponseView {
  /**
   * Render a successful standard JSON response
   */
  public static success<T>(
    res: Response,
    data: T,
    meta?: PaginationMeta,
    message: string = 'Operation completed successfully',
    statusCode: number = 200
  ): Response {
    const payload: ApiResponse<T> = {
      success: true,
      message,
      data,
      meta,
      timestamp: new Date().toISOString()
    };
    return res.status(statusCode).json(payload);
  }

  /**
   * Render a successful resource creation response (HTTP 201)
   */
  public static created<T>(
    res: Response,
    data: T,
    message: string = 'Resource created successfully'
  ): Response {
    return this.success(res, data, undefined, message, 201);
  }

  /**
   * Render an error standard JSON response
   */
  public static error(
    res: Response,
    message: string = 'An error occurred processing the request',
    code: string = 'INTERNAL_ERROR',
    statusCode: number = 500,
    details?: unknown
  ): Response {
    const payload: ApiResponse = {
      success: false,
      error: {
        code,
        message,
        details
      },
      timestamp: new Date().toISOString()
    };
    return res.status(statusCode).json(payload);
  }

  /**
   * Render 400 Bad Request error
   */
  public static badRequest(
    res: Response,
    message: string = 'Invalid request parameters',
    details?: unknown
  ): Response {
    return this.error(res, message, 'BAD_REQUEST', 400, details);
  }

  /**
   * Render 404 Not Found error
   */
  public static notFound(
    res: Response,
    message: string = 'Resource not found'
  ): Response {
    return this.error(res, message, 'NOT_FOUND', 404);
  }
}
